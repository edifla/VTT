import type { MessageProps } from '../types/MessageProps';

export function ErrorMessage({ text }: MessageProps) {
  return <div role="alert">{text && <p className="border-l-4 border-ember pl-3 text-ember">{text}</p>}</div>;
}
