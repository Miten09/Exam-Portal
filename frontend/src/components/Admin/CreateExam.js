import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { examAPI } from '../../services/api';
import { FaPlus, FaTrash, FaSave } from 'react-icons/fa';
import './CreateExam.css';

function CreateExam() {
  const navigate = useNavigate();
  const [examData, setExamData] = useState({
    title: '',
    description: '',
    duration: 30,
    totalQuestions: 0
  });

  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState({
    questionNumber: 1,
    title: '',
    description: '',
    codeSnippet: '',
    difficulty: 'Medium',
    marks: 5
  });

  const [step, setStep] = useState(1); // 1: Exam Details, 2: Add Questions

  const handleExamChange = (e) => {
    setExamData({
      ...examData,
      [e.target.name]: e.target.value
    });
  };

  const handleQuestionChange = (e) => {
    setCurrentQuestion({
      ...currentQuestion,
      [e.target.name]: e.target.value
    });
  };

  const handleCreateExam = async (e) => {
    e.preventDefault();

    if (!examData.title || !examData.duration) {
      toast.error('Please fill in all required fields');
      return;
    }

    setStep(2);
    toast.info('Now add questions to your exam');
  };

  const addQuestion = () => {
    if (!currentQuestion.title || !currentQuestion.description) {
      toast.error('Please fill in question title and description');
      return;
    }

    setQuestions([...questions, currentQuestion]);
    setCurrentQuestion({
      questionNumber: questions.length + 2,
      title: '',
      description: '',
      codeSnippet: '',
      difficulty: 'Medium',
      marks: 5
    });
    toast.success('Question added!');
  };

  const removeQuestion = (index) => {
    const updated = questions.filter((_, i) => i !== index);
    setQuestions(updated);
    toast.info('Question removed');
  };

  const saveExam = async () => {
    if (questions.length === 0) {
      toast.error('Please add at least one question');
      return;
    }

    try {
      // Create exam
      const examResponse = await examAPI.create({
        ...examData,
        totalQuestions: questions.length
      });

      if (examResponse.data.success) {
        const examId = examResponse.data.data._id;

        // Add all questions
        for (const question of questions) {
          await examAPI.addQuestion(examId, question);
        }

        toast.success('Exam created successfully!');
        navigate('/admin/dashboard');
      }
    } catch (error) {
      toast.error('Failed to create exam');
      console.error(error);
    }
  };

  return (
    <div className="page-container">
      <div className="create-exam-header">
        <h1>Create New Exam</h1>
        <p>Step {step} of 2</p>
      </div>

      {step === 1 && (
        <div className="card">
          <h2>Exam Details</h2>
          <form onSubmit={handleCreateExam}>
            <div className="form-group">
              <label>Exam Title *</label>
              <input
                type="text"
                name="title"
                value={examData.title}
                onChange={handleExamChange}
                className="form-control"
                placeholder="e.g., JavaScript Fundamentals Test"
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={examData.description}
                onChange={handleExamChange}
                className="form-control"
                rows="4"
                placeholder="Brief description of the exam..."
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Duration (minutes) *</label>
                <input
                  type="number"
                  name="duration"
                  value={examData.duration}
                  onChange={handleExamChange}
                  className="form-control"
                  min="1"
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary">
              Next: Add Questions →
            </button>
          </form>
        </div>
      )}

      {step === 2 && (
        <>
          <div className="card">
            <h2>Add Questions ({questions.length} added)</h2>
            
            <div className="form-group">
              <label>Question {currentQuestion.questionNumber} Title *</label>
              <input
                type="text"
                name="title"
                value={currentQuestion.title}
                onChange={handleQuestionChange}
                className="form-control"
                placeholder="e.g., What is a closure in JavaScript?"
              />
            </div>

            <div className="form-group">
              <label>Description *</label>
              <textarea
                name="description"
                value={currentQuestion.description}
                onChange={handleQuestionChange}
                className="form-control"
                rows="4"
                placeholder="Detailed question description..."
              />
            </div>

            <div className="form-group">
              <label>Code Snippet (Optional)</label>
              <textarea
                name="codeSnippet"
                value={currentQuestion.codeSnippet}
                onChange={handleQuestionChange}
                className="form-control code-input"
                rows="6"
                placeholder="// Paste code snippet here..."
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Difficulty</label>
                <select
                  name="difficulty"
                  value={currentQuestion.difficulty}
                  onChange={handleQuestionChange}
                  className="form-control"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>

              <div className="form-group">
                <label>Marks</label>
                <input
                  type="number"
                  name="marks"
                  value={currentQuestion.marks}
                  onChange={handleQuestionChange}
                  className="form-control"
                  min="1"
                />
              </div>
            </div>

            <button onClick={addQuestion} className="btn btn-success">
              <FaPlus /> Add Question
            </button>
          </div>

          {questions.length > 0 && (
            <div className="card">
              <h2>Questions Added ({questions.length})</h2>
              
              <div className="questions-list">
                {questions.map((q, index) => (
                  <div key={index} className="question-item">
                    <div className="question-header">
                      <h3>Q{q.questionNumber}: {q.title}</h3>
                      <button 
                        onClick={() => removeQuestion(index)} 
                        className="btn-icon btn-danger"
                      >
                        <FaTrash />
                      </button>
                    </div>
                    <p>{q.description}</p>
                    {q.codeSnippet && (
                      <pre className="code-preview">{q.codeSnippet}</pre>
                    )}
                    <div className="question-meta">
                      <span className={`badge badge-${q.difficulty.toLowerCase()}`}>
                        {q.difficulty}
                      </span>
                      <span className="marks">{q.marks} marks</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="form-actions">
                <button onClick={saveExam} className="btn btn-primary btn-lg">
                  <FaSave /> Save Exam
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default CreateExam;