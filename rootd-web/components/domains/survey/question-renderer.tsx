"use client"

import type { Question } from "@/types/question"
import { MultipleChoiceQuestion } from "./multiple-choice-question"
import { TextQuestion } from "./text-question"
import { RatingQuestion } from "./rating-question"
import { CheckboxQuestion } from "./checkbox-question"
import { DropdownQuestion } from "./dropdown-question"
import { YesNoQuestion } from "./yes-no-question"
import { LikertScaleQuestion } from "./likert-scale-question"
import { NPSScoreQuestion } from "./nps-score-question"
import { StarRatingQuestion } from "./star-rating-question"
import { SliderQuestion } from "./slider-question"
import { DatePickerQuestion } from "./date-picker-question"
import { EmailQuestion } from "./email-question"
import { PhoneQuestion } from "./phone-question"
import { NumberQuestion } from "./number-question"
import { FileUploadQuestion } from "./file-upload-question"
import { AddressQuestion } from "./address-question"
import { RankingQuestion } from "./ranking-question"
import { ToggleQuestion } from "./toggle-question"
import { OTPQuestion } from "./otp-question"
import { GeoPointQuestion } from "./geo-point-question"
import { HiddenQuestion } from "./hidden-question"
import { MatrixQuestion } from "./matrix-question"
import { TableQuestion } from "./table-question"
import { RepeaterQuestion } from "./repeater-question"
import { GroupQuestion } from "./group-question"
import { SectionQuestion } from "./section-question"
import { SignatureQuestion } from "./signature-question"
import { PaymentQuestion } from "./payment-question"

interface QuestionRendererProps {
  question: Question
  value?: any
  onChange: (value: any) => void
}

export function QuestionRenderer({ question, value, onChange }: QuestionRendererProps) {
  switch (question.type) {
    // Text Types
    case "short_text":
    case "text": // Legacy alias
      return (
        <TextQuestion
          question={question}
          value={value}
          onChange={onChange}
          inputType="text"
          rows={1}
        />
      )

    case "long_text":
      return (
        <TextQuestion
          question={question}
          value={value}
          onChange={onChange}
          inputType="text"
          rows={4}
        />
      )

    // Single Selection
    case "single_select":
    case "radio":
    case "multiple_choice": // Legacy alias
    case "single_choice": // Legacy alias
      return (
        <MultipleChoiceQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "dropdown":
    case "country":
      return (
        <DropdownQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "yes_no":
    case "true_false":
      return (
        <YesNoQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "toggle":
      return (
        <ToggleQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    // Multiple Selection
    case "checkbox":
    case "multi_select":
    case "chips":
      return (
        <CheckboxQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    // Rating & Scale
    case "rating":
      return (
        <RatingQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "likert":
    case "likert_scale": // Legacy alias
      return (
        <LikertScaleQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "nps":
    case "nps_score": // Legacy alias
      return (
        <NPSScoreQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "star_rating":
      return (
        <StarRatingQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "slider":
      return (
        <SliderQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    // Date & Time
    case "date":
    case "date_picker": // Legacy alias
      return (
        <DatePickerQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "time":
    case "time_picker": // Legacy alias
      return (
        <DatePickerQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "datetime":
    case "date_time": // Legacy alias
      return (
        <DatePickerQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "date_range":
      return (
        <DatePickerQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    // File & Media
    case "file":
    case "file_upload": // Legacy alias
      return (
        <FileUploadQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "image":
    case "image_upload": // Legacy alias
      return (
        <FileUploadQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    // Advanced Input
    case "email":
      return (
        <EmailQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "phone":
      return (
        <PhoneQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "url":
      return (
        <TextQuestion
          question={question}
          value={value}
          onChange={onChange}
          inputType="url"
        />
      )

    case "number":
    case "currency":
    case "percentage":
      return (
        <NumberQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "otp":
      return (
        <OTPQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    // Location & Address
    case "address":
      return (
        <AddressQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "geo_point":
      return (
        <GeoPointQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "postal_code":
      return (
        <TextQuestion
          question={question}
          value={value}
          onChange={onChange}
          inputType="text"
        />
      )

    // Complex Types
    case "ranking":
      return (
        <RankingQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "matrix":
      return (
        <MatrixQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "table":
      return (
        <TableQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "repeater":
      return (
        <RepeaterQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "group":
      return (
        <GroupQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "section":
      return (
        <SectionQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    // Specialized
    case "contact_info":
      return (
        <TextQuestion
          question={question}
          value={value}
          onChange={onChange}
          inputType="text"
        />
      )

    case "consent":
      return (
        <CheckboxQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "hidden":
      return (
        <HiddenQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "payment":
      return (
        <PaymentQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "signature":
      return (
        <SignatureQuestion
          question={question}
          value={value}
          onChange={onChange}
        />
      )

    case "voice":
      return (
        <div className="p-4 border rounded-md">
          <p className="text-sm text-muted-foreground">
            Voice recording not yet implemented in the UI
          </p>
        </div>
      )

    default:
      return (
        <div className="p-4 border rounded-md">
          <p className="text-sm text-muted-foreground">
            Question type &quot;{question.type}&quot; is not yet supported
          </p>
        </div>
      )
  }
}

