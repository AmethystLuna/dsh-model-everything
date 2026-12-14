/**
 * Diagram notes as model-facing context.
 *
 * A note is not a user message: the reader's question is the message, and the note says what the picture
 * meant. It therefore enters the durable history the same way workspace instructions do - a sourced
 * `user/message` folded into the next step by `agent/pre-step` - and the page needs no composer write.
 *
 * The transport from the page is the `/dme-annotation` command: commands run against the agent without
 * creating a model message, so the note is held here until the next user turn carries it.
 *
 * @module dsh-model-everything/injection
 */

import type { Context } from '@deepseek-ai/cordis'
import { createUserMessage } from '@deepseek-ai/dsh-llm'
import type { PreStepDecision } from '@deepseek-ai/dsh-agent'
import type { Session, UserMessage } from '@deepseek-ai/dsh-session'
import { annotationBlock, type Annotation, withoutEmptyQuestion } from './annotation.js'

/** The producer identity of one annotation context. */
export interface DmeAnnotationSource {
  kind: 'dme-annotation'
  form: 'notice'
  summary: string
  notes: Annotation[]
}

declare module '@deepseek-ai/dsh-llm' {
  interface MessageSourceMap {
    'dme-annotation': DmeAnnotationSource
  }
}

/** A command service shape, kept structural so the optional service needs no dependency. */
interface CommandsLike {
  register(definition: {
    name: string
    description: string
    input: { hint: string }
    recordInput?: boolean
    handler: (invocation: { agent: { session: Session }; rawInput: string }) => { kind: 'success' | 'error'; text: string }
  }): () => void
}

const MAX_NOTES = 50
const MAX_NOTE_CHARS = 4000
const MAX_LABEL_CHARS = 400

/**
 * The model-facing frame for a batch of notes.
 *
 * `</system-reminder>` is escaped before it enters the frame: a note is reader text, and reader text must not
 * be able to close a plugin-owned frame.
 */
export function annotationContextText(notes: Annotation[]): string {
  const block = withoutEmptyQuestion(annotationBlock(notes))
    .replaceAll('</system-reminder>', '&lt;/system-reminder&gt;')
  return [
    '<system-reminder>',
    'These diagram annotations belong to the user message just above.',
    'They are not a new question: use them while answering that message.',
    '',
    block,
    '</system-reminder>',
  ].join(String.fromCharCode(10))
}

/** Parse the command payload, refusing a malformed or oversized one. */
export function parseAnnotationPayload(rawInput: string): Annotation[] | undefined {
  let parsed: unknown
  try {
    parsed = JSON.parse(rawInput)
  } catch {
    return undefined
  }
  if (parsed === null || typeof parsed !== 'object') return undefined
  const notes = (parsed as { notes?: unknown }).notes
  if (!Array.isArray(notes) || notes.length > MAX_NOTES) return undefined
  const cleaned: Annotation[] = []
  for (const item of notes) {
    if (item === null || typeof item !== 'object') return undefined
    const record = item as Record<string, unknown>
    const nodeId = typeof record.nodeId === 'string' ? record.nodeId.trim() : ''
    if (nodeId === '' || nodeId.length > MAX_LABEL_CHARS) return undefined
    const note = typeof record.note === 'string' ? record.note.slice(0, MAX_NOTE_CHARS) : ''
    const label = typeof record.label === 'string' ? record.label.trim().slice(0, MAX_LABEL_CHARS) : undefined
    cleaned.push({ nodeId, ...(label === undefined || label === '' ? {} : { label }), note })
  }
  return cleaned
}

/**
 * Register the transport and the injection point.
 *
 * The command is optional: a host without `ctx.commands` simply cannot receive a note, and the pre-step
 * listener still exists for a page that submits through another adapter later.
 */
export function installAnnotationInjection(ctx: Context): void {
  const pending = new WeakMap<Session, Annotation[]>()
  let commandRegistered = false

  const registerCommand = (): void => {
    if (commandRegistered) return
    const commands = ctx.get('commands') as CommandsLike | undefined
    if (commands === undefined) return
    try {
      ctx.effect(() => commands.register({
        name: 'dme-annotation',
        description: 'Attach diagram annotations to the next message',
        input: { hint: '<json>' },
        recordInput: false,
        handler: ({ agent, rawInput }) => {
          const notes = parseAnnotationPayload(rawInput)
          if (notes === undefined) return { kind: 'error', text: 'Malformed or oversized annotation payload.' }
          if (notes.length === 0) {
            pending.delete(agent.session)
            return { kind: 'success', text: 'Diagram annotations cleared.' }
          }
          pending.set(agent.session, notes)
          return { kind: 'success', text: 'Diagram annotations ready for the next message (' + String(notes.length) + ').' }
        },
      }), 'dsh-model-everything: annotation command')
      commandRegistered = true
    } catch (error) {
      console.warn('[dsh-model-everything] annotation command did not register', error)
    }
  }

  registerCommand()
  ctx.on('agent/pre-step', async ({ agent, messages, step }, next): Promise<PreStepDecision> => {
    const decision = await next()
    registerCommand()
    const notes = pending.get(agent.session)
    if (notes === undefined || notes.length === 0) return decision
    // Attach to the first step of a turn only: a tool continuation is not a new user message, and a note
    // must not be repeated on every step of the same turn.
    if (step !== 1 || decision.kind === 'reject' || decision.messages.length === 0) return decision
    const source: DmeAnnotationSource = {
      kind: 'dme-annotation',
      form: 'notice',
      summary: 'Diagram annotations ×' + String(notes.length),
      notes,
    }
    const message = createUserMessage({
      content: [{ type: 'text', text: annotationContextText(notes) }],
      source,
    }) as UserMessage
    let lastClaimed = -1
    for (let index = decision.messages.length - 1; index >= 0; index -= 1) {
      if (messages.includes(decision.messages[index])) {
        lastClaimed = index
        break
      }
    }
    pending.delete(agent.session)
    const nextMessages = [...decision.messages]
    nextMessages.splice(lastClaimed + 1, 0, message)
    return {
      ...decision,
      messages: nextMessages,
    }
  })
}
