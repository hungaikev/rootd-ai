"use client"

import { use, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Search } from "lucide-react"
import { EXPERIENCE_TYPE_INFO, EXPERIENCE_TYPES } from "@/lib/experience-types"
import type { ExperienceType } from "@/types/experience"

export default function NewExperiencePage({
  params,
}: {
  params: Promise<{ orgId: string; projectId: string }>
}) {
  const { orgId, projectId } = use(params)
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")

  const filteredTypes = EXPERIENCE_TYPES.filter((type) => {
    const info = EXPERIENCE_TYPE_INFO[type]
    return (
      searchQuery === "" ||
      info.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      info.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      type.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/${orgId}/projects/${projectId}`}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Project
              </Link>
            </Button>
          </div>
          <h1 className="text-3xl font-bold">Create New Experience</h1>
          <p className="text-muted-foreground">
            Select an experience type to get started
          </p>
        </div>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search experience types..."
              value={searchQuery}
              onChange={(e) => setSearchQuery((e.target as HTMLInputElement).value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Experience Types */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
        {filteredTypes.map((type) => {
          const info = EXPERIENCE_TYPE_INFO[type]
          return (
            <Card
              key={type}
              className="hover:shadow-md transition-shadow cursor-pointer"
              onClick={() =>
                router.push(
                  `/${orgId}/projects/${projectId}/experiences/new/${type}`
                )
              }
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{info.icon}</span>
                    <div>
                      <CardTitle className="text-xl">{info.label}</CardTitle>
                      <Badge variant="outline" className="text-xs mt-1">
                        {type}
                      </Badge>
                    </div>
                  </div>
                </div>
                <CardDescription className="mt-2">
                  {info.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {info.useCases && info.useCases.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">
                      Common Use Cases:
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {info.useCases.slice(0, 3).map((useCase, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {useCase}
                        </Badge>
                      ))}
                      {info.useCases.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{info.useCases.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>
                )}
                <Button
                  className="w-full mt-2"
                  onClick={(e) => {
                    e.stopPropagation()
                    router.push(
                      `/${orgId}/projects/${projectId}/experiences/new/${type}`
                    )
                  }}
                >
                  Create {info.label}
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredTypes.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              No experience types found matching "{searchQuery}"
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

