import { Eye, MessageSquare, FileText, Users } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

interface StatCardsProps {
  stats: {
    views: number | null
    inquiries: number
    quotes: number
    contacts: number
  }
  isLoading?: boolean
}

export function StatCards({ stats, isLoading }: StatCardsProps) {
  const cards = [
    { icon: Eye, label: 'Views', value: stats.views },
    { icon: MessageSquare, label: 'Inquiries', value: stats.inquiries },
    { icon: FileText, label: 'Quotes', value: stats.quotes },
    { icon: Users, label: 'Contacts', value: stats.contacts },
  ]

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-5 w-5 rounded bg-surface-variant mb-2" />
              <div className="h-3 w-24 rounded bg-surface-variant mb-2" />
              <div className="h-6 w-20 rounded bg-surface-variant" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label} className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-on-surface-variant">{card.label}</p>
                {card.value === null ? (
                  <p className="text-base font-semibold text-on-surface-variant mt-3">
                    Not tracked yet
                  </p>
                ) : (
                  <p className="text-3xl font-bold text-on-surface mt-2">
                    {card.value.toLocaleString()}
                  </p>
                )}
              </div>
              <card.icon className="h-5 w-5 text-primary opacity-60" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
