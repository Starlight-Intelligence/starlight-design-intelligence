/**
 * The ids of requests that may or may not have gone through.
 *
 * When an answer gets lost, the same request keeps its id until it succeeds, also when the person
 * tries something else in between. So your server can see that it is the same request.
 */
export class Attempts {
  #open = new Map<string, string>()
  #newId: () => string

  constructor(newId: () => string = () => crypto.randomUUID()) {
    this.#newId = newId
  }

  /** `request` is the canonical text of the intent. */
  idFor(request: string): string {
    const id = this.#open.get(request) ?? this.#newId()
    this.#open.set(request, id)
    return id
  }

  /** Call when the server confirmed it. The same request after this is a new one. */
  settle(request: string) {
    this.#open.delete(request)
  }
}
