import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { ArrowLeft, Download, MessageSquare, Send, CheckCircle, AlertCircle, FileText } from 'lucide-react';
import HeatmapDisplay from '../components/HeatmapDisplay';

function ResultPage() {
  const { resultId } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [correctDiagnosis, setCorrectDiagnosis] = useState('');
  const [rating, setRating] = useState(0);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  useEffect(() => {
    fetchResult();
  }, [resultId]);

  const fetchResult = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/result/${resultId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setResult(response.data.result);
    } catch (error) {
      console.error('Failed to fetch result:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setSubmittingFeedback(true);

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        'http://localhost:5000/api/feedback',
        {
          result_id: resultId,
          feedback,
          correct_diagnosis: correctDiagnosis,
          rating,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setFeedbackSubmitted(true);
      setFeedback('');
      setCorrectDiagnosis('');
      setRating(0);
    } catch (error) {
      console.error('Failed to submit feedback:', error);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const handleDownloadReport = () => {
    // Generate downloadable report (simple text format)
    const reportContent = `
SMARTSCAN MEDICAL IMAGING REPORT
================================

Patient Information:
- Name: ${result.patient_name}
- ID: ${result.patient_id}
- Scan Date: ${new Date(result.timestamp).toLocaleString()}

AI Analysis Results:
- Detected Condition: ${result.disease_detected}
- AI Confidence: ${(result.severity_score * 100).toFixed(1)}%
- Urgency Level: ${result.urgency}

Clinical Details:
${result.details}

Recommendations:
${result.recommendations.map((rec, idx) => `${idx + 1}. ${rec}`).join('\n')}

---
Analyzed by: ${result.uploaded_by}
Generated: ${new Date().toLocaleString()}
    `.trim();

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SmartScan_Report_${result.patient_id}_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analysis results...</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="card text-center py-12">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-navy-900 mb-2">Result Not Found</h2>
          <p className="text-gray-600 mb-6">The requested scan result could not be found.</p>
          <Link to="/dashboard" className="btn-primary inline-block">
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <Link
          to="/dashboard"
          className="inline-flex items-center space-x-2 text-navy-800 hover:text-navy-700 mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-semibold">Back to Dashboard</span>
        </Link>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-navy-900 mb-2">Analysis Results</h1>
            <p className="text-gray-600">
              Patient: {result.patient_name} (ID: {result.patient_id})
            </p>
          </div>
          <button
            onClick={handleDownloadReport}
            className="btn-secondary flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Download Report</span>
          </button>
        </div>
      </motion.div>

      {/* Heatmap Visualization */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-8"
      >
        <HeatmapDisplay
          originalImage={`http://localhost:5000/uploads/${result.original_image}`}
          heatmapImage={`http://localhost:5000/static/heatmaps/${result.heatmap_path}`}
          disease={result.disease_detected}
          confidence={result.severity_score}
          urgency={result.urgency}
        />
      </motion.div>

      {/* Clinical Details */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8"
      >
        {/* Details */}
        <div className="card">
          <h3 className="text-xl font-bold text-navy-900 mb-4 flex items-center space-x-2">
            <FileText className="w-5 h-5" />
            <span>Clinical Details</span>
          </h3>
          <p className="text-gray-700 leading-relaxed">{result.details}</p>
          
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>Analyzed by: {result.uploaded_by}</span>
              <span>{new Date(result.timestamp).toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        <div className="card">
          <h3 className="text-xl font-bold text-navy-900 mb-4">📋 Clinical Recommendations</h3>
          <ul className="space-y-3">
            {result.recommendations.map((rec, idx) => (
              <li key={idx} className="flex items-start space-x-2">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <span className="text-gray-700">{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>

      {/* Doctor Feedback Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="card"
      >
        <h3 className="text-xl font-bold text-navy-900 mb-4 flex items-center space-x-2">
          <MessageSquare className="w-5 h-5" />
          <span>Doctor Feedback</span>
        </h3>
        <p className="text-gray-600 mb-4">
          Your feedback helps improve our AI model's accuracy. Please share your clinical insights.
        </p>

        {feedbackSubmitted ? (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
            <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-3" />
            <p className="text-green-800 font-semibold">Thank you for your feedback!</p>
            <p className="text-sm text-green-700 mt-1">Your input will help improve our AI model.</p>
          </div>
        ) : (
          <form onSubmit={handleFeedbackSubmit} className="space-y-4">
            {/* Rating */}
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-2">
                Rate AI Accuracy (1-5)
              </label>
              <div className="flex space-x-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`text-3xl ${
                      star <= rating ? 'text-yellow-500' : 'text-gray-300'
                    } hover:text-yellow-400 transition-colors`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            {/* Correct Diagnosis */}
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-2">
                Correct Diagnosis (if different)
              </label>
              <input
                type="text"
                value={correctDiagnosis}
                onChange={(e) => setCorrectDiagnosis(e.target.value)}
                className="input-field"
                placeholder="Enter correct diagnosis if AI was incorrect"
              />
            </div>

            {/* Feedback Text */}
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-2">
                Additional Comments
              </label>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="input-field"
                rows="4"
                placeholder="Share your clinical observations, suggestions for improvement, or any concerns..."
                required
              ></textarea>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submittingFeedback || !feedback.trim()}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {submittingFeedback ? (
                <>
                  <div className="loading-spinner border-white w-5 h-5"></div>
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Submit Feedback</span>
                </>
              )}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}

export default ResultPage;
