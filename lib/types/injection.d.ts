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
import type { Context } from '@deepseek-ai/cordis';
import { type Annotation } from './annotation.js';
/** The producer identity of one annotation context. */
export interface DmeAnnotationSource {
    kind: 'dme-annotation';
    form: 'notice';
    summary: string;
    notes: Annotation[];
}
declare module '@deepseek-ai/dsh-llm' {
    interface MessageSourceMap {
        'dme-annotation': DmeAnnotationSource;
    }
}
/**
 * The model-facing frame for a batch of notes.
 *
 * `</system-reminder>` is escaped before it enters the frame: a note is reader text, and reader text must not
 * be able to close a plugin-owned frame.
 */
export declare function annotationContextText(notes: Annotation[]): string;
/** Parse the command payload, refusing a malformed or oversized one. */
export declare function parseAnnotationPayload(rawInput: string): Annotation[] | undefined;
/**
 * Register the transport and the injection point.
 *
 * The command is optional: a host without `ctx.commands` simply cannot receive a note, and the pre-step
 * listener still exists for a page that submits through another adapter later.
 */
export declare function installAnnotationInjection(ctx: Context): void;
