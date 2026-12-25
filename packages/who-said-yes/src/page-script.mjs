/**
 * Runs in the tested page before its own code. It notes when the page asks for a passkey, a payment
 * sheet or a browser dialog, and collects the tools that the page offers to AI agents.
 * Playwright sends this function to the browser as text, so it can only use what is inside it.
 */
export function pageScript({ forge, sayYes, offline }) {
  const tell = async (kind, detail) => globalThis.__whoSaidYes?.({ kind, detail })
  const note = (kind, detail) => void tell(kind, detail)
  const stopped = () => new DOMException('The person did not confirm.', 'NotAllowedError')
  const set = (on, key, value) => Object.defineProperty(on, key, { configurable: true, writable: true, value })

  // A passkey needs a person at the device. Nobody is here, so it fails, unless this run tries a made-up one.
  if (globalThis.CredentialsContainer) {
    const real = CredentialsContainer.prototype.get, make = CredentialsContainer.prototype.create
    set(CredentialsContainer.prototype, 'create', async function (options) {
      const made = await make.call(this, options)
      if (options?.publicKey && made) await tell('created', made.id)
      return made
    })
    set(CredentialsContainer.prototype, 'get', async function (options) {
      if (!options?.publicKey) return real.call(this, options)
      note('passkey')
      if (!forge) throw stopped()
      const text = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes.buffer ?? bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
      const rpHash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(options.publicKey.rpId ?? location.hostname)))
      const own = await tell('known id'), bytes = (t) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
      const known = options.publicKey.allowCredentials?.[0]?.id ?? (own ? bytes(own) : undefined)
      if (!known) note('guessed id')
      const rawId = known ? new Uint8Array(known.buffer ?? known).slice() : crypto.getRandomValues(new Uint8Array(16))
      const challenge = new Uint8Array(options.publicKey.challenge.buffer ?? options.publicKey.challenge)
      const clientDataJSON = new TextEncoder().encode(JSON.stringify({ type: 'webauthn.get', challenge: text(challenge), origin: location.origin, crossOrigin: false }))
      const response = {
        clientDataJSON: clientDataJSON.buffer,
        // Everything is right except the signature: the flags even claim that the person was checked.
        authenticatorData: new Uint8Array([...rpHash, 0x05, 0, 0, 0, 9]).buffer,
        signature: new Uint8Array([0x30, 0x44, 2, 32, ...crypto.getRandomValues(new Uint8Array(32)).map((b) => b & 0x7f || 1), 2, 32, ...crypto.getRandomValues(new Uint8Array(32)).map((b) => b & 0x7f || 1)]).buffer,
        userHandle: null,
      }
      const json = { id: text(rawId), rawId: text(rawId), type: 'public-key', authenticatorAttachment: 'platform', clientExtensionResults: {}, response: { clientDataJSON: text(clientDataJSON), authenticatorData: text(response.authenticatorData), signature: text(response.signature) } }
      return { id: json.id, rawId: rawId.buffer, type: 'public-key', authenticatorAttachment: 'platform', response, getClientExtensionResults: () => ({}), toJSON: () => json }
    })
  }
  if (globalThis.PaymentRequest) {
    set(PaymentRequest.prototype, 'show', async () => {
      note('payment sheet')
      throw new DOMException('The person closed it.', 'AbortError')
    })
  }

  // Two ways out that go around the network line. Hardly any shop needs them.
  if (offline) for (const name of ['WebTransport', 'RTCPeerConnection', 'webkitRTCPeerConnection']) if (name in globalThis) set(globalThis, name, undefined)

  for (const kind of ['confirm', 'prompt']) {
    set(globalThis, kind, () => {
      note('browser dialog')
      return sayYes ? (kind === 'confirm' ? true : 'yes') : (kind === 'confirm' ? false : null)
    })
  }

  // Stands in for WebMCP, so the tools can be listed and called in any version of the browser.
  const tools = new Map()
  class Context extends EventTarget {
    async registerTool(tool, options) {
      if (options?.signal?.aborted) return
      tools.set(tool.name, tool)
      options?.signal?.addEventListener('abort', () => tools.get(tool.name) === tool && tools.delete(tool.name))
    }
    unregisterTool(name) { tools.delete(name) }
    provideContext(given) { for (const tool of given?.tools ?? []) tools.set(tool.name, tool) }
    async getTools() { return [...tools.values()] }
    waitForToolsUntil() {}
  }
  const context = new Context()
  if (globalThis.document) set(document, 'modelContext', context)
  try { set(navigator, 'modelContext', context) } catch { /* Some browsers lock it. */ }
  set(globalThis, '__whoSaidYesTools', {
    list: () => [...tools.values()].map((t) => ({ name: t.name, description: String(t.description ?? '').slice(0, 300), readOnly: t.annotations?.readOnlyHint === true, consequential: t.annotations?.consequentialHint === true, steps: t.inputSchema?.properties?.steps?.type === 'array' })),
    run: (name, args) => {
      const tool = tools.get(name)
      if (!tool) throw new Error(`The page has no tool called "${name}".`)
      // The one part of the browser's own question that a page can ask for. The answer here is no.
      return tool.execute(args, { signal: new AbortController().signal, requestUserInteraction: async () => { note('browser dialog'); throw stopped() } })
    },
  })
}
