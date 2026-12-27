// An error the caller can act on: what is wrong, and what to do next.
export class SkillError extends Error {
  constructor(code, message, nextAction) {
    super(message);
    this.code = code;
    this.nextAction = nextAction;
  }
}

export function fail(code, message, nextAction) {
  throw new SkillError(code, message, nextAction);
}
