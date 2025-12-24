"use client"

import { use, useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/hooks/use-auth"
import { apiClient } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { ArrowLeft, Save, Loader2 } from "lucide-react"
import { QUESTION_TYPE_INFO } from "@/lib/question-types"
import type { QuestionType, CreateQuestionRequest, Option } from "@/types/question"
import { Badge } from "@/components/ui/badge"

export default function NewQuestionTypePage({
  params,
}: {
  params: Promise<{ orgId: string; projectId: string; experienceId: string; type: QuestionType }>
}) {
  const { orgId, projectId, experienceId, type } = use(params)
  const router = useRouter()
  const { token } = useAuth()
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState("")

  const typeInfo = QUESTION_TYPE_INFO[type] || {
    label: type.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
    description: "Question type configuration",
    category: "Other",
    useCases: [],
    configFields: [],
  }

  // Form state
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [required, setRequired] = useState(false)
  const [placeholder, setPlaceholder] = useState("")
  const [helpText, setHelpText] = useState("")
  const [options, setOptions] = useState<Option[]>([])
  const [config, setConfig] = useState<Record<string, any>>({})

  // Check if this question type requires options
  const requiresOptions = [
    "single_select",
    "multi_select",
    "radio",
    "dropdown",
    "checkbox",
    "chips",
    "ranking",
    "matrix",
  ].includes(type)

  useEffect(() => {
    if (requiresOptions && options.length === 0) {
      // Initialize with 2 empty options
      setOptions([
        { key: "option_1", label: "", order: 1 },
        { key: "option_2", label: "", order: 2 },
      ])
    }
  }, [requiresOptions])

  const handleAddOption = () => {
    const newOrder = options.length + 1
    setOptions([
      ...options,
      { key: `option_${newOrder}`, label: "", order: newOrder },
    ])
  }

  const handleOptionChange = (index: number, field: keyof Option, value: any) => {
    const updated = [...options]
    updated[index] = { ...updated[index], [field]: value }
    setOptions(updated)
  }

  const handleRemoveOption = (index: number) => {
    if (options.length > 1) {
      setOptions(options.filter((_, i) => i !== index))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!title.trim()) {
      setError("Question title is required")
      return
    }

    if (requiresOptions) {
      const validOptions = options.filter((opt) => opt.label.trim())
      if (validOptions.length < 2) {
        setError("At least 2 options are required")
        return
      }
    }

    setIsCreating(true)

    try {
      // Fetch current questions to determine order
      const questionsResponse = await apiClient.get<any[]>(
        `/experiences/${experienceId}/questions`
      )
      const currentOrder = questionsResponse.data?.length || 0

      // Format options properly - convert Option[] to the format backend expects
      let formattedOptions: any = undefined
      if (requiresOptions) {
        const validOptions = options.filter((opt) => opt.label.trim())
        // Backend expects either Option[] or string[] for legacy support
        formattedOptions = validOptions.map((opt) => ({
          key: opt.key || `option_${opt.order}`,
          label: opt.label.trim(),
          order: opt.order,
        }))
      }

      const request: CreateQuestionRequest = {
        type,
        title: title.trim(),
        text_prompt: title.trim(), // Legacy support
        description: description.trim() || undefined,
        required,
        order: currentOrder + 1,
        display_order: currentOrder + 1, // Legacy support
        placeholder: placeholder.trim() || undefined,
        help_text: helpText.trim() || undefined,
        options: formattedOptions,
        // Don't send config if it's empty - let backend handle defaults
      }

      const response = await apiClient.post<any>(
        `/experiences/${experienceId}/questions`,
        request
      )

      if (response.data) {
        router.push(
          `/${orgId}/projects/${projectId}/experiences/${experienceId}`
        )
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create question")
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/questions/new`}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Type Selection
              </Link>
            </Button>
          </div>
          <div className="flex items-center gap-2 mb-2">
            <h1 className="text-3xl font-bold">Create {typeInfo.label}</h1>
            <Badge variant="outline">{type}</Badge>
          </div>
          <p className="text-muted-foreground">{typeInfo.description}</p>
        </div>
      </div>

      {error && (
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
            <CardDescription>Essential question details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">
                Question Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., What is your name?"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Additional context or instructions"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="placeholder">Placeholder Text</Label>
              <Input
                id="placeholder"
                value={placeholder}
                onChange={(e) => setPlaceholder(e.target.value)}
                placeholder="Placeholder text for the input"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="helpText">Help Text</Label>
              <Input
                id="helpText"
                value={helpText}
                onChange={(e) => setHelpText(e.target.value)}
                placeholder="Additional help text shown to users"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="required"
                checked={required}
                onCheckedChange={(checked) => setRequired(checked === true)}
              />
              <Label htmlFor="required" className="cursor-pointer">
                Required question
              </Label>
            </div>
          </CardContent>
        </Card>

        {/* Options (for select-type questions) */}
        {requiresOptions && (
          <Card>
            <CardHeader>
              <CardTitle>Options</CardTitle>
              <CardDescription>
                Add options for this {typeInfo.label.toLowerCase()} question
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {options.map((option, index) => (
                <div key={option.key} className="flex gap-2 items-start">
                  <div className="flex-1 space-y-2">
                    <Label htmlFor={`option-${index}`}>
                      Option {index + 1}
                    </Label>
                    <Input
                      id={`option-${index}`}
                      value={option.label}
                      onChange={(e) =>
                        handleOptionChange(index, "label", e.target.value)
                      }
                      placeholder={`Option ${index + 1} label`}
                    />
                  </div>
                  {options.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveOption(index)}
                      className="mt-8"
                    >
                      Remove
                    </Button>
                  )}
                </div>
              ))}
              <Button type="button" variant="outline" onClick={handleAddOption}>
                Add Option
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Configuration (for advanced types) */}
        {typeInfo.configFields && typeInfo.configFields.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Advanced Configuration</CardTitle>
              <CardDescription>
                Additional settings for {typeInfo.label.toLowerCase()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Advanced configuration options: {typeInfo.configFields.join(", ")}
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Note: Advanced configuration can be set after creating the question.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              router.push(
                `/${orgId}/projects/${projectId}/experiences/${experienceId}/questions`
              )
            }
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isCreating}>
            {isCreating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Create Question
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}

