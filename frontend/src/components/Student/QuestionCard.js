import React from 'react';
import { DIFFICULTY_COLORS } from '../../utils/constants';
import './QuestionCard.css';

function QuestionCard({ question, answer, onAnswerChange, questionNumber }) {
  return (
    <div className="question-card">
      <div className="question-header">
        <div className="question-title">
          <span className="question-number">Question {questionNumber}</span>
          <h2>{question.title}</h2>
        </div>
        <div className="question-meta">
          <span 
            className="difficulty-badge"
            style={{ background: DIFFICULTY_COLORS[question.difficulty] }}
          >
            {question.difficulty}
          </span>
          <span className="marks-badge">{question.marks} marks</span>
        </div>
      </div>

      <div className="question-description">
        <p>{question.description}</p>
      </div>

      {question.codeSnippet && (
        <div className="code-snippet">
          <div className="code-header">
            <span>📝 Code Snippet</span>
          </div>
          <pre><code>{question.codeSnippet}</code></pre>
        </div>
      )}

      <div className="answer-section">
        <label className="answer-label">
          ✍️ Your Answer
          <span className="char-count">
            {answer.length} characters
          </span>
        </label>
        <textarea
          className="answer-textarea"
          value={answer}
          onChange={(e) => onAnswerChange(e.target.value)}
          placeholder="Write your answer here...

You can:
- Explain concepts
- Write code
- Provide examples
- Add explanations

Your answer will be auto-saved every 10 seconds."
          rows={15}
        />
      </div>
    </div>
  );
}

export default QuestionCard;