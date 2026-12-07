export type BombaclartErrorCode = "UNKNOWN_SOUND" | "INVALID_OPTION" | "NO_PLAYER" | "PLAYBACK_FAILED";

export class BombaclartError extends Error {
  readonly code: BombaclartErrorCode;

  constructor(message: string, code: BombaclartErrorCode) {
    super(message);
    this.name = "BombaclartError";
    this.code = code;
  }
}
