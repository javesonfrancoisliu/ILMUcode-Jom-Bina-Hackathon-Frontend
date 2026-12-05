'use client'

import { useEffect, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { MessageSquare, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ApiError, api } from '@/lib/api'
import {
  ChatReplyOutSchema,
  ChatRequestSchema,
  type ChatReplyOut,
  type ChatRequest,
} from '@/lib/schemas'

interface LocalMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  citations?: string[]
  suggestions?: string[]
}

const DEFAULT_PROMPTS = [
  'Compare total move-in cost across my bundles',
  'Which bundle fits quiet weekday study best?',
]

export function MatchChatPanel({ runId }: { runId: string }) {
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<LocalMessage[]>([])
  const [errorText, setErrorText] = useState<string | null>(null)

  useEffect(() => {
    setSessionId(null)
    setInput('')
    setMessages([])
    setErrorText(null)
  }, [runId])

  const chatMutation = useMutation({
    mutationFn: async (vars: { payload: ChatRequest; targetRunId: string }) => {
      const response = await api<ChatReplyOut>(
        `/matches/runs/${encodeURIComponent(vars.targetRunId)}/chat`,
        {
          method: 'POST',
          body: JSON.stringify(vars.payload),
        }
      )
      return ChatReplyOutSchema.parse(response)
    },
    onSuccess: (reply, vars) => {
      setSessionId(reply.session_id)
      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, role: 'user', content: vars.payload.message },
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          content: reply.reply,
          citations: reply.citations,
          suggestions: reply.suggestions,
        },
      ])
      setInput('')
      setErrorText(null)
    },
    onError: (err) => {
      if (err instanceof ApiError) {
        setErrorText(
          err.body.trace_id
            ? `${err.body.message} (Trace ID: ${err.body.trace_id})`
            : err.body.message
        )
        return
      }
      setErrorText('Unable to get a match chat reply right now.')
    },
  })

  function sendPrompt(text: string) {
    if (chatMutation.isPending) return
    const parsed = ChatRequestSchema.safeParse({
      message: text,
      session_id: sessionId,
    })
    if (!parsed.success) {
      setErrorText(parsed.error.issues[0]?.message || 'Enter a valid question.')
      return
    }
    setErrorText(null)
    chatMutation.mutate({ payload: parsed.data, targetRunId: runId })
  }

  const latestSuggestions =
    [...messages].reverse().find((m) => m.role === 'assistant')?.suggestions ?? DEFAULT_PROMPTS

  return (
    <section className="bg-surface-elevated border border-outline rounded-xl p-2xl shadow-card space-y-lg">
      <div className="flex items-center gap-sm">
        <MessageSquare className="w-5 h-5 text-primary" aria-hidden="true" />
        <div>
          <h2 className="text-title-lg text-on-surface">Ask about these bundles</h2>
          <p className="text-body-sm text-on-surface-variant">
            Every reply is grounded against your match run facts.
          </p>
        </div>
      </div>

      {messages.length > 0 && (
        <div className="space-y-md max-h-80 overflow-y-auto pr-xs">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-xl p-lg ${
                msg.role === 'user'
                  ? 'bg-primary text-on-primary ml-auto max-w-xl'
                  : 'bg-surface border border-outline text-on-surface max-w-2xl'
              }`}
            >
              <p className="text-body-md whitespace-pre-wrap">{msg.content}</p>
              {msg.citations && msg.citations.length > 0 && (
                <p className="text-label-sm text-on-surface-variant mt-xs">
                  Referenced IDs: {msg.citations.join(', ')}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {latestSuggestions.length > 0 && (
        <div className="flex flex-wrap gap-sm">
          {latestSuggestions.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={chatMutation.isPending}
              onClick={() => sendPrompt(prompt)}
              className="px-md py-xs rounded-full bg-surface border border-outline text-label-sm text-on-surface hover:bg-mint transition-colors disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {errorText && (
        <p className="text-body-sm text-error" role="alert">
          {errorText}
        </p>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault()
          sendPrompt(input)
        }}
        className="flex gap-sm"
      >
        <Input
          placeholder="Ask about rent, deposit, roommates, or commute..."
          value={input}
          maxLength={2000}
          disabled={chatMutation.isPending}
          onChange={(e) => setInput(e.target.value)}
        />
        <Button type="submit" isLoading={chatMutation.isPending}>
          <Send className="w-4 h-4 mr-xs" />
          Ask
        </Button>
      </form>
    </section>
  )
}
