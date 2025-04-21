export class BrokerError extends Error {
  public statusCode?: number;
  public origin?: string;

  constructor(message: string, statusCode?: number, origin?: string) {
    super(message);
    this.name = 'BrokerError';
    this.statusCode = statusCode;
    this.origin = origin;
  }
}
