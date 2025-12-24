package postgres

import (
	"context"
	"encoding/json"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
)

type AnswerRepository struct {
	db *pgxpool.Pool
}

func NewAnswerRepository(db *pgxpool.Pool) *AnswerRepository {
	return &AnswerRepository{db: db}
}

func (r *AnswerRepository) Create(ctx context.Context, answer *domain.Answer) error {
	query := `
		INSERT INTO answers (id, response_id, question_id, value_text, value_number, value_json, created_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
	`
	var valueJSON []byte
	if answer.ValueJSON != nil {
		valueJSON, _ = json.Marshal(answer.ValueJSON)
	}
	_, err := r.db.Exec(ctx, query,
		answer.ID,
		answer.ResponseID,
		answer.QuestionID,
		answer.ValueText,
		answer.ValueNumber,
		valueJSON,
		answer.CreatedAt,
	)
	return err
}

func (r *AnswerRepository) GetByResponseID(ctx context.Context, responseID uuid.UUID) ([]domain.Answer, error) {
	query := `
		SELECT id, response_id, question_id, value_text, value_number, value_json, created_at
		FROM answers
		WHERE response_id = $1
		ORDER BY created_at ASC
	`
	rows, err := r.db.Query(ctx, query, responseID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var answers []domain.Answer
	for rows.Next() {
		var answer domain.Answer
		var valueText *string
		var valueNumber *float64
		var valueJSON []byte
		var createdAt time.Time
		if err := rows.Scan(
			&answer.ID,
			&answer.ResponseID,
			&answer.QuestionID,
			&valueText,
			&valueNumber,
			&valueJSON,
			&createdAt,
		); err != nil {
			return nil, err
		}
		answer.ValueText = valueText
		answer.ValueNumber = valueNumber
		if len(valueJSON) > 0 {
			json.Unmarshal(valueJSON, &answer.ValueJSON)
		}
		answer.CreatedAt = createdAt
		answers = append(answers, answer)
	}
	return answers, rows.Err()
}

func (r *AnswerRepository) GetByQuestionID(ctx context.Context, questionID uuid.UUID) ([]domain.Answer, error) {
	query := `
		SELECT id, response_id, question_id, value_text, value_number, value_json, created_at
		FROM answers
		WHERE question_id = $1
		ORDER BY created_at ASC
	`
	rows, err := r.db.Query(ctx, query, questionID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var answers []domain.Answer
	for rows.Next() {
		var answer domain.Answer
		var valueText *string
		var valueNumber *float64
		var valueJSON []byte
		var createdAt time.Time
		if err := rows.Scan(
			&answer.ID,
			&answer.ResponseID,
			&answer.QuestionID,
			&valueText,
			&valueNumber,
			&valueJSON,
			&createdAt,
		); err != nil {
			return nil, err
		}
		answer.ValueText = valueText
		answer.ValueNumber = valueNumber
		if len(valueJSON) > 0 {
			json.Unmarshal(valueJSON, &answer.ValueJSON)
		}
		answer.CreatedAt = createdAt
		answers = append(answers, answer)
	}
	return answers, rows.Err()
}

