export class LoginQueueFullError extends Error {
  public constructor() {
    super('Too many login checks are waiting already. Try again later.');
    this.name = 'LoginQueueFullError';
  }
}
