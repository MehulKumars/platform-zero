/** Finds <script> blocks written inside a page, leaving out ones that load a file or hold data. */
export const INLINE = /<script\b((?:(?!\ssrc=|type=["'](?!module|text\/javascript))[^>])*)>([\s\S]*?)<\/script>/gi;
