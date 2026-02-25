import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { theme, createStyles } from '../../theme';
import { feedbackApi, feedbackUtils } from '../../api/feedback';

const Feedback = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [feedbacks, setFeedbacks] = useState([]);
  const [productReviews, setProductReviews] = useState([]);
  const [customerFeedbacks, setCustomerFeedbacks] = useState([]);
  const [feedbackReplies, setFeedbackReplies] = useState([]);
  const [productReviewResponses, setProductReviewResponses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, positive, negative, neutral
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // all, orders, products, general
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [showReplies, setShowReplies] = useState({});

  useEffect(() => {
    fetchAllFeedback();
  }, []);

  const fetchAllFeedback = async () => {
    try {
      // Fetch all feedback types
      const [orderFeedback, productReviews, customerFeedback, replies, reviewResponses] = await Promise.allSettled([
        feedbackApi.getOrderFeedback(),
        feedbackApi.getProductReviews(),
        feedbackApi.getCustomerFeedback(),
        feedbackApi.getFeedbackReplies(),
        feedbackApi.getProductReviewResponses()
      ]);

      // Set feedback data
      if (orderFeedback.status === 'fulfilled') {
        setFeedbacks(orderFeedback.value.map(item => ({ ...item, type: 'order' })));
      } else {
        setFeedbacks([]);
      }
      
      if (productReviews.status === 'fulfilled') {
        setProductReviews(productReviews.value.map(item => ({ ...item, type: 'product' })));
      } else {
        setProductReviews([]);
      }
      
      if (customerFeedback.status === 'fulfilled') {
        setCustomerFeedbacks(customerFeedback.value.map(item => ({ ...item, type: 'general' })));
      } else {
        setCustomerFeedbacks([]);
      }

      if (replies.status === 'fulfilled') {
        setFeedbackReplies(replies.value);
      } else {
        setFeedbackReplies([]);
      }

      if (reviewResponses.status === 'fulfilled') {
        setProductReviewResponses(reviewResponses.value);
      } else {
        setProductReviewResponses([]);
      }
    } catch (error) {
      console.error('Error fetching feedbacks:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSentimentFromRating = (rating) => {
    if (rating >= 4) return 'positive';
    if (rating <= 2) return 'negative';
    return 'neutral';
  };

  const getRepliesForFeedback = (feedback) => {
    if (feedback.type === 'product') {
      return productReviewResponses.filter(response => response.review_id === feedback.review_id);
    } else if (feedback.type === 'general') {
      return feedbackReplies.filter(reply => reply.feedback_id === feedback.feedback_id);
    }
    return [];
  };

  const handleReply = async (feedback) => {
    if (!replyText.trim()) return;

    try {
      let response;
      
      if (feedback.type === 'product') {
        response = await feedbackApi.createProductReviewResponse({
          review_id: feedback.review_id,
          response: replyText,
        });
      } else {
        // For order feedback and general feedback
        response = await feedbackApi.createFeedbackReply({
          feedback_id: feedback.feedback_id,
          reply: replyText,
        });
      }

      setReplyText('');
      setReplyingTo(null);
      // Refresh the data to show the new reply
      fetchAllFeedback();
    } catch (error) {
      console.error('Error submitting reply:', error);
    }
  };

  const toggleReplies = (feedbackId) => {
    setShowReplies(prev => ({
      ...prev,
      [feedbackId]: !prev[feedbackId]
    }));
  };

  const getSentimentColor = (sentiment) => {
    switch (sentiment) {
      case 'positive':
        return theme.colors.status.success;
      case 'negative':
        return theme.colors.status.error;
      case 'neutral':
        return theme.colors.status.warning;
      default:
        return theme.colors.text.secondary;
    }
  };

  const getSentimentIcon = (sentiment) => {
    switch (sentiment) {
      case 'positive':
        return '😊';
      case 'negative':
        return '😞';
      case 'neutral':
        return '😐';
      default:
        return '📝';
    }
  };

  // Combine all feedback types
  const allFeedbacks = [
    ...feedbacks,
    ...productReviews.map(review => ({
      ...review,
      feedback_id: review.review_id,
      order_id: review.item_id,
      comments: review.comment,
      feedback_date: review.created_at
    })),
    ...customerFeedbacks.map(feedback => ({
      ...feedback,
      order_id: null,
      comments: feedback.comment,
      feedback_date: feedback.created_at
    }))
  ];

  const filteredFeedbacks = allFeedbacks.filter(feedback => {
    const sentiment = feedbackUtils.getSentiment(feedback.rating);
    const matchesFilter = filter === 'all' || sentiment === filter;
    const matchesSearch = feedback.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         feedback.comments?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         feedback.feedback_id?.toString().includes(searchTerm);
    return matchesFilter && matchesSearch;
  });

  const stats = {
    total: allFeedbacks.length,
    positive: allFeedbacks.filter(f => feedbackUtils.getSentiment(f.rating) === 'positive').length,
    negative: allFeedbacks.filter(f => feedbackUtils.getSentiment(f.rating) === 'negative').length,
    neutral: allFeedbacks.filter(f => feedbackUtils.getSentiment(f.rating) === 'neutral').length,
    orders: feedbacks.length,
    products: productReviews.length,
    general: customerFeedbacks.length,
  };

  return (
    <div style={createStyles.mainLayout}>
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <div style={createStyles.contentArea}>
        <Navbar title="Customer Feedback" notificationCount={stats.negative} />

        {/* Main Content */}
        <main style={createStyles.mainContent}>
          {/* Stats Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '15px',
            marginBottom: '30px'
          }}>
            <div style={createStyles.card}>
              <div style={{ 
                fontSize: '20px', 
                marginBottom: '8px',
                opacity: 0.7,
                color: theme.colors.text.secondary
              }}>
                📊
              </div>
              <h3 style={{ 
                ...createStyles.bodyText, 
                fontSize: '14px', 
                margin: '0 0 8px 0' 
              }}>
                Total
              </h3>
              <p style={{ 
                ...createStyles.bodyText, 
                fontSize: '20px', 
                fontWeight: 'bold', 
                margin: 0 
              }}>
                {loading ? '...' : stats.total}
              </p>
            </div>

            <div style={createStyles.card}>
              <div style={{ 
                fontSize: '20px', 
                marginBottom: '8px',
                opacity: 0.7,
                color: theme.colors.status.success
              }}>
                😊
              </div>
              <h3 style={{ 
                ...createStyles.bodyText, 
                fontSize: '14px', 
                margin: '0 0 8px 0' 
              }}>
                Positive
              </h3>
              <p style={{ 
                ...createStyles.bodyText, 
                fontSize: '20px', 
                fontWeight: 'bold', 
                margin: 0,
                color: theme.colors.status.success
              }}>
                {loading ? '...' : stats.positive}
              </p>
            </div>

            <div style={createStyles.card}>
              <div style={{ 
                fontSize: '20px', 
                marginBottom: '8px',
                opacity: 0.7,
                color: theme.colors.status.error
              }}>
                😞
              </div>
              <h3 style={{ 
                ...createStyles.bodyText, 
                fontSize: '14px', 
                margin: '0 0 8px 0' 
              }}>
                Negative
              </h3>
              <p style={{ 
                ...createStyles.bodyText, 
                fontSize: '20px', 
                fontWeight: 'bold', 
                margin: 0,
                color: theme.colors.status.error
              }}>
                {loading ? '...' : stats.negative}
              </p>
            </div>

            <div style={createStyles.card}>
              <div style={{ 
                fontSize: '20px', 
                marginBottom: '8px',
                opacity: 0.7,
                color: theme.colors.status.warning
              }}>
                😐
              </div>
              <h3 style={{ 
                ...createStyles.bodyText, 
                fontSize: '14px', 
                margin: '0 0 8px 0' 
              }}>
                Neutral
              </h3>
              <p style={{ 
                ...createStyles.bodyText, 
                fontSize: '20px', 
                fontWeight: 'bold', 
                margin: 0,
                color: theme.colors.status.warning
              }}>
                {loading ? '...' : stats.neutral}
              </p>
            </div>

            <div style={createStyles.card}>
              <div style={{ 
                fontSize: '20px', 
                marginBottom: '8px',
                opacity: 0.7,
                color: theme.colors.text.secondary
              }}>
                🛒
              </div>
              <h3 style={{ 
                ...createStyles.bodyText, 
                fontSize: '14px', 
                margin: '0 0 8px 0' 
              }}>
                Orders
              </h3>
              <p style={{ 
                ...createStyles.bodyText, 
                fontSize: '20px', 
                fontWeight: 'bold', 
                margin: 0 
              }}>
                {loading ? '...' : stats.orders}
              </p>
            </div>

            <div style={createStyles.card}>
              <div style={{ 
                fontSize: '20px', 
                marginBottom: '8px',
                opacity: 0.7,
                color: theme.colors.text.secondary
              }}>
                🍽️
              </div>
              <h3 style={{ 
                ...createStyles.bodyText, 
                fontSize: '14px', 
                margin: '0 0 8px 0' 
              }}>
                Products
              </h3>
              <p style={{ 
                ...createStyles.bodyText, 
                fontSize: '20px', 
                fontWeight: 'bold', 
                margin: 0 
              }}>
                {loading ? '...' : stats.products}
              </p>
            </div>

            <div style={createStyles.card}>
              <div style={{ 
                fontSize: '20px', 
                marginBottom: '8px',
                opacity: 0.7,
                color: theme.colors.text.secondary
              }}>
                💬
              </div>
              <h3 style={{ 
                ...createStyles.bodyText, 
                fontSize: '14px', 
                margin: '0 0 8px 0' 
              }}>
                General
              </h3>
              <p style={{ 
                ...createStyles.bodyText, 
                fontSize: '20px', 
                fontWeight: 'bold', 
                margin: 0 
              }}>
                {loading ? '...' : stats.general}
              </p>
            </div>
          </div>

          {/* Filters and Search */}
          <div style={{
            ...createStyles.card,
            marginBottom: '30px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}>
            {/* Type Tabs */}
            <div style={{
              display: 'flex',
              gap: '10px',
              flexWrap: 'wrap',
              alignItems: 'center',
              borderBottom: `1px solid ${theme.colors.border.primary}`,
              paddingBottom: '10px'
            }}>
              <span style={{ color: theme.colors.text.primary, fontWeight: '500', marginRight: '10px' }}>Type:</span>
              {[
                { key: 'all', label: 'All', icon: '📊' },
                { key: 'order', label: 'Orders', icon: '🛒' },
                { key: 'product', label: 'Products', icon: '🍽️' },
                { key: 'general', label: 'General', icon: '💬' }
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  style={{
                    ...createStyles.button,
                    backgroundColor: activeTab === tab.key ? theme.colors.background.active : 'transparent',
                    color: theme.colors.text.primary,
                    border: 'none',
                    borderBottom: activeTab === tab.key ? `2px solid ${theme.colors.text.primary}` : 'none',
                    borderRadius: '0',
                    padding: '8px 12px',
                    fontSize: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            <div style={{
              display: 'flex',
              gap: '15px',
              flexWrap: 'wrap',
              alignItems: 'center'
            }}>
              <span style={{ color: theme.colors.text.primary, fontWeight: '500' }}>Sentiment:</span>
              {['all', 'positive', 'negative', 'neutral'].map((filterType) => (
                <button
                  key={filterType}
                  onClick={() => setFilter(filterType)}
                  style={{
                    ...createStyles.button,
                    backgroundColor: filter === filterType ? theme.colors.background.active : 'transparent',
                    color: theme.colors.text.primary,
                    border: `1px solid ${theme.colors.border.primary}`,
                    textTransform: 'capitalize',
                    padding: '8px 16px',
                    fontSize: '14px'
                  }}
                >
                  {filterType}
                </button>
              ))}
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '15px'
            }}>
              <span style={{ color: theme.colors.text.primary, fontWeight: '500' }}>Search:</span>
              <input
                type="text"
                placeholder="Search by customer name, comment, or order ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  flex: 1,
                  padding: '10px 15px',
                  backgroundColor: theme.colors.background.main,
                  border: `1px solid ${theme.colors.border.primary}`,
                  borderRadius: theme.borderRadius.sm,
                  color: theme.colors.text.primary,
                  fontSize: '14px',
                  maxWidth: '400px'
                }}
              />
            </div>
          </div>

          {/* Feedback List */}
          <div style={createStyles.card}>
            <h3 style={{ 
              ...createStyles.heading, 
              fontSize: '20px', 
              marginBottom: '20px' 
            }}>
              Recent Feedback
            </h3>

            {loading ? (
              <div style={{ 
                textAlign: 'center', 
                padding: '40px',
                color: theme.colors.text.secondary 
              }}>
                Loading feedback...
              </div>
            ) : filteredFeedbacks.length === 0 ? (
              <div style={{ 
                textAlign: 'center', 
                padding: '40px',
                color: theme.colors.text.secondary 
              }}>
                No feedback found
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {filteredFeedbacks.map((feedback) => {
                  const sentiment = feedbackUtils.getSentiment(feedback.rating);
                  return (
                    <div
                      key={feedback.feedback_id}
                      style={{
                        padding: '20px',
                        backgroundColor: theme.colors.background.main,
                        border: `1px solid ${theme.colors.border.primary}`,
                        borderRadius: theme.borderRadius.md,
                        transition: theme.transitions.normal,
                      }}
                    >
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: '15px'
                      }}>
                        <div style={{ flex: 1 }}>
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            marginBottom: '8px'
                          }}>
                            <span style={{
                              fontSize: '20px'
                            }}>
                              {getSentimentIcon(sentiment)}
                            </span>
                            <span style={{
                              ...createStyles.bodyText,
                              fontWeight: 'bold',
                              fontSize: '16px'
                            }}>
                              {feedback.customer_name || 'Anonymous Customer'}
                            </span>
                            <span style={{
                              ...createStyles.bodyText,
                              color: getSentimentColor(sentiment),
                              fontSize: '12px',
                              padding: '2px 8px',
                              backgroundColor: `${getSentimentColor(sentiment)}20`,
                              borderRadius: theme.borderRadius.sm,
                              textTransform: 'capitalize',
                              marginLeft: '10px'
                            }}>
                              {sentiment}
                            </span>
                            <span style={{
                              ...createStyles.bodyText,
                              color: theme.colors.text.secondary,
                              fontSize: '12px',
                              padding: '2px 8px',
                              backgroundColor: `${theme.colors.background.active}`,
                              borderRadius: theme.borderRadius.sm,
                              textTransform: 'capitalize',
                              marginLeft: '5px'
                            }}>
                              {feedback.type}
                            </span>
                          </div>
                        
                        <div style={{
                          ...createStyles.bodyText,
                          fontSize: '14px',
                          color: theme.colors.text.secondary,
                          marginBottom: '5px'
                        }}>
                          {feedback.type === 'order' && `Order #${feedback.order_id}`}
                          {feedback.type === 'product' && `Product #${feedback.item_id}`}
                          {feedback.type === 'general' && 'General Feedback'}
                          {' • '}
                          {new Date(feedback.feedback_date).toLocaleDateString()}
                        </div>
                      </div>

                      <div style={{
                        ...createStyles.bodyText,
                        fontSize: '14px',
                        color: theme.colors.text.secondary
                      }}>
                        {feedback.rating ? '⭐'.repeat(feedback.rating) : 'No rating'}
                      </div>
                    </div>

                    <div style={{
                      ...createStyles.bodyText,
                      fontSize: '15px',
                      lineHeight: '1.5',
                      color: theme.colors.text.primary
                    }}>
                      {feedback.comments || 'No comment provided'}
                    </div>

                    {/* Replies Section */}
                    <div style={{ marginTop: '15px' }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        marginBottom: '10px'
                      }}>
                        <button
                          onClick={() => toggleReplies(feedback.feedback_id)}
                          style={{
                            ...createStyles.button,
                            backgroundColor: 'transparent',
                            color: theme.colors.text.secondary,
                            border: `1px solid ${theme.colors.border.primary}`,
                            padding: '5px 10px',
                            fontSize: '12px',
                            cursor: 'pointer'
                          }}
                        >
                          {showReplies[feedback.feedback_id] ? 'Hide' : 'Show'} Replies ({getRepliesForFeedback(feedback).length})
                        </button>
                        <button
                          onClick={() => setReplyingTo(feedback.feedback_id)}
                          style={{
                            ...createStyles.button,
                            backgroundColor: theme.colors.background.active,
                            color: theme.colors.text.primary,
                            border: `1px solid ${theme.colors.border.primary}`,
                            padding: '5px 10px',
                            fontSize: '12px',
                            cursor: 'pointer'
                          }}
                        >
                          Reply
                        </button>
                      </div>

                      {/* Reply Form */}
                      {replyingTo === feedback.feedback_id && (
                        <div style={{
                          padding: '15px',
                          backgroundColor: theme.colors.background.active,
                          borderRadius: theme.borderRadius.md,
                          marginBottom: '10px'
                        }}>
                          <textarea
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Type your reply here..."
                            style={{
                              width: '100%',
                              minHeight: '80px',
                              padding: '10px',
                              backgroundColor: theme.colors.background.main,
                              border: `1px solid ${theme.colors.border.primary}`,
                              borderRadius: theme.borderRadius.sm,
                              color: theme.colors.text.primary,
                              fontSize: '14px',
                              resize: 'vertical',
                              marginBottom: '10px'
                            }}
                          />
                          <div style={{
                            display: 'flex',
                            gap: '10px',
                            justifyContent: 'flex-end'
                          }}>
                            <button
                              onClick={() => {
                                setReplyingTo(null);
                                setReplyText('');
                              }}
                              style={{
                                ...createStyles.button,
                                backgroundColor: 'transparent',
                                color: theme.colors.text.secondary,
                                border: `1px solid ${theme.colors.border.primary}`,
                                padding: '8px 16px',
                                fontSize: '14px'
                              }}
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleReply(feedback)}
                              style={{
                                ...createStyles.button,
                                backgroundColor: theme.colors.status.success,
                                color: 'white',
                                border: 'none',
                                padding: '8px 16px',
                                fontSize: '14px'
                              }}
                            >
                              Send Reply
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Display Replies */}
                      {showReplies[feedback.feedback_id] && (
                        <div style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px'
                        }}>
                          {getRepliesForFeedback(feedback).map((reply) => (
                            <div key={reply.reply_id} style={{
                              padding: '12px',
                              backgroundColor: theme.colors.background.active,
                              borderRadius: theme.borderRadius.md,
                              borderLeft: `3px solid ${theme.colors.status.info}`
                            }}>
                              <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: '8px'
                              }}>
                                <span style={{
                                  ...createStyles.bodyText,
                                  fontSize: '12px',
                                  color: theme.colors.text.secondary
                                }}>
                                  Admin Response
                                </span>
                                <span style={{
                                  ...createStyles.bodyText,
                                  fontSize: '12px',
                                  color: theme.colors.text.secondary
                                }}>
                                  {new Date(reply.replied_at || reply.responded_at).toLocaleDateString()}
                                </span>
                              </div>
                              <div style={{
                                ...createStyles.bodyText,
                                fontSize: '14px',
                                color: theme.colors.text.primary,
                                lineHeight: '1.4'
                              }}>
                                {reply.reply || reply.response}
                              </div>
                            </div>
                          ))}
                          {getRepliesForFeedback(feedback).length === 0 && (
                            <div style={{
                              padding: '10px',
                              textAlign: 'center',
                              color: theme.colors.text.secondary,
                              fontSize: '14px'
                            }}>
                              No replies yet
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Feedback;
