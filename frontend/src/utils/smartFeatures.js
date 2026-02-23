// ============================================
// SMART / AI FEATURES FOR TASK MANAGER
// ============================================

/**
 * 🧠 AUTO PRIORITY SUGGESTION
 * Analyzes deadline, keywords, and description to suggest priority
 */
export const suggestPriority = (task) => {
  const { title = '', description = '', dueDate, tags = [] } = task;
  
  let score = 0;
  const text = `${title} ${description}`.toLowerCase();
  
  // 1. Deadline urgency (40 points)
  if (dueDate) {
    const daysUntilDue = Math.floor((new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilDue < 0) score += 40; // Overdue
    else if (daysUntilDue === 0) score += 35; // Due today
    else if (daysUntilDue === 1) score += 30; // Due tomorrow
    else if (daysUntilDue <= 3) score += 25; // Due in 3 days
    else if (daysUntilDue <= 7) score += 15; // Due this week
    else if (daysUntilDue <= 14) score += 5; // Due in 2 weeks
  }
  
  // 2. Urgency keywords (30 points)
  const urgentKeywords = ['urgent', 'asap', 'critical', 'emergency', 'immediately', 'important', 'crucial'];
  const highKeywords = ['soon', 'priority', 'deadline', 'meeting', 'presentation', 'review'];
  const lowKeywords = ['maybe', 'someday', 'consider', 'optional', 'if time', 'nice to have'];
  
  if (urgentKeywords.some(keyword => text.includes(keyword))) score += 30;
  else if (highKeywords.some(keyword => text.includes(keyword))) score += 20;
  else if (lowKeywords.some(keyword => text.includes(keyword))) score -= 10;
  
  // 3. Action words (20 points)
  const actionWords = ['fix', 'bug', 'error', 'broken', 'issue', 'problem', 'fail'];
  if (actionWords.some(word => text.includes(word))) score += 20;
  
  // 4. Business impact (10 points)
  const businessKeywords = ['client', 'customer', 'revenue', 'sales', 'ceo', 'manager', 'boss'];
  if (businessKeywords.some(keyword => text.includes(keyword))) score += 10;
  
  // Determine priority based on score
  if (score >= 50) return 'urgent';
  if (score >= 30) return 'high';
  if (score >= 15) return 'medium';
  return 'low';
};

/**
 * 🏷️ SMART CATEGORY DETECTION
 * Automatically categorizes tasks based on keywords
 */
export const detectCategory = (task) => {
  const { title = '', description = '', tags = [] } = task;
  const text = `${title} ${description} ${tags.join(' ')}`.toLowerCase();
  
  const categories = {
    work: ['work', 'office', 'job', 'meeting', 'project', 'client', 'business', 'email', 'report', 'presentation'],
    personal: ['personal', 'home', 'family', 'self', 'health', 'fitness', 'exercise', 'doctor'],
    shopping: ['buy', 'purchase', 'shop', 'order', 'amazon', 'store', 'grocery'],
    finance: ['pay', 'bill', 'bank', 'money', 'tax', 'invoice', 'budget', 'finance'],
    learning: ['learn', 'study', 'course', 'read', 'book', 'tutorial', 'practice', 'education'],
    coding: ['code', 'debug', 'develop', 'programming', 'api', 'bug', 'feature', 'git', 'deploy'],
    health: ['health', 'medical', 'appointment', 'medicine', 'workout', 'gym', 'diet'],
    social: ['call', 'text', 'message', 'friend', 'party', 'event', 'birthday', 'celebrate'],
  };
  
  let bestMatch = 'general';
  let maxMatches = 0;
  
  for (const [category, keywords] of Object.entries(categories)) {
    const matches = keywords.filter(keyword => text.includes(keyword)).length;
    if (matches > maxMatches) {
      maxMatches = matches;
      bestMatch = category;
    }
  }
  
  return bestMatch;
};

/**
 * 🤖 SMART TASK GROUPING
 * Groups tasks intelligently by multiple factors
 */
export const groupTasks = (tasks, groupBy = 'smart') => {
  if (!tasks || tasks.length === 0) return {};
  
  switch (groupBy) {
    case 'smart':
      // Intelligent grouping by category + priority
      return tasks.reduce((groups, task) => {
        const category = task.category || detectCategory(task);
        const priority = task.priority || 'medium';
        const key = `${category}_${priority}`;
        
        if (!groups[key]) {
          groups[key] = {
            category,
            priority,
            tasks: [],
            count: 0
          };
        }
        
        groups[key].tasks.push(task);
        groups[key].count++;
        return groups;
      }, {});
      
    case 'category':
      return tasks.reduce((groups, task) => {
        const category = task.category || detectCategory(task);
        if (!groups[category]) groups[category] = [];
        groups[category].push(task);
        return groups;
      }, {});
      
    case 'priority':
      return tasks.reduce((groups, task) => {
        const priority = task.priority || 'medium';
        if (!groups[priority]) groups[priority] = [];
        groups[priority].push(task);
        return groups;
      }, {});
      
    case 'deadline':
      return tasks.reduce((groups, task) => {
        const key = getDeadlineGroup(task.dueDate);
        if (!groups[key]) groups[key] = [];
        groups[key].push(task);
        return groups;
      }, {});
      
    default:
      return { all: tasks };
  }
};

/**
 * 📅 DEADLINE GROUP HELPER
 */
const getDeadlineGroup = (dueDate) => {
  if (!dueDate) return 'No deadline';
  
  const now = new Date();
  const due = new Date(dueDate);
  const daysUntilDue = Math.floor((due - now) / (1000 * 60 * 60 * 24));
  
  if (daysUntilDue < 0) return 'Overdue';
  if (daysUntilDue === 0) return 'Today';
  if (daysUntilDue === 1) return 'Tomorrow';
  if (daysUntilDue <= 7) return 'This week';
  if (daysUntilDue <= 14) return 'Next week';
  if (daysUntilDue <= 30) return 'This month';
  return 'Later';
};

/**
 * 📝 AUTO DESCRIPTION EXPANDER
 * Expands short titles into more detailed descriptions
 */
export const expandDescription = (title) => {
  if (!title) return '';
  
  const text = title.toLowerCase();
  
  // Pattern matching for common task types
  const patterns = [
    {
      pattern: /fix|bug|error|issue/,
      template: 'Investigate and resolve the issue. Check error logs, reproduce the problem, implement a fix, and test thoroughly.'
    },
    {
      pattern: /meeting|call|discuss/,
      template: 'Prepare agenda, gather necessary materials, and ensure all participants are notified. Follow up with summary notes after completion.'
    },
    {
      pattern: /review|check|verify/,
      template: 'Thoroughly review all aspects, check for accuracy and completeness, provide feedback, and approve or request changes as needed.'
    },
    {
      pattern: /buy|purchase|order/,
      template: 'Research options, compare prices, check reviews, place order, and track delivery. Save receipt for records.'
    },
    {
      pattern: /learn|study|read/,
      template: 'Dedicate focused time to study the material. Take notes, practice concepts, and review key points. Set aside time for hands-on practice if applicable.'
    },
    {
      pattern: /write|create|draft/,
      template: 'Research topic, create outline, draft content, review and edit for clarity and accuracy, then finalize and publish/submit.'
    },
    {
      pattern: /deploy|release|launch/,
      template: 'Complete pre-deployment checklist, backup current version, deploy to staging for testing, then deploy to production. Monitor for issues post-launch.'
    },
    {
      pattern: /test|qa|validate/,
      template: 'Create test plan, execute test cases, document results, report any bugs or issues, and verify fixes after implementation.'
    }
  ];
  
  for (const { pattern, template } of patterns) {
    if (pattern.test(text)) {
      return template;
    }
  }
  
  // Default expansion
  return `Complete this task: ${title}. Break down into smaller steps if needed and track progress.`;
};

/**
 * 📊 GENERATE TASK SUMMARY
 * Creates daily/weekly summaries of completed tasks
 */
export const generateTaskSummary = (tasks, period = 'daily') => {
  const now = new Date();
  const completedTasks = tasks.filter(task => task.status === 'completed');
  
  // Filter by period
  const periodTasks = completedTasks.filter(task => {
    const completedDate = new Date(task.completedAt || task.updatedAt);
    
    if (period === 'daily') {
      return completedDate.toDateString() === now.toDateString();
    } else if (period === 'weekly') {
      const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
      return completedDate >= weekAgo;
    } else if (period === 'monthly') {
      return completedDate.getMonth() === now.getMonth() && 
             completedDate.getFullYear() === now.getFullYear();
    }
    return false;
  });
  
  // Calculate statistics
  const totalCompleted = periodTasks.length;
  const categories = groupTasks(periodTasks, 'category');
  const priorities = groupTasks(periodTasks, 'priority');
  
  // Group by category
  const categoryBreakdown = Object.entries(categories).map(([category, tasks]) => ({
    category,
    count: tasks.length,
    percentage: ((tasks.length / totalCompleted) * 100).toFixed(1)
  }));
  
  // Group by priority
  const priorityBreakdown = Object.entries(priorities).map(([priority, tasks]) => ({
    priority,
    count: tasks.length,
    percentage: ((tasks.length / totalCompleted) * 100).toFixed(1)
  }));
  
  // Top tasks
  const topTasks = periodTasks
    .sort((a, b) => {
      const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
      return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
    })
    .slice(0, 5);
  
  return {
    period,
    totalCompleted,
    date: now.toDateString(),
    categoryBreakdown,
    priorityBreakdown,
    topTasks: topTasks.map(t => ({
      title: t.title,
      priority: t.priority,
      category: t.category || detectCategory(t)
    })),
    productivityScore: calculateProductivityScore(periodTasks, tasks)
  };
};

/**
 * 🎯 PRODUCTIVITY SCORE CALCULATION
 * Calculates a productivity score (0-100)
 */
export const calculateProductivityScore = (completedTasks, allTasks) => {
  if (!allTasks || allTasks.length === 0) return 0;
  
  let score = 0;
  
  // 1. Completion rate (40 points)
  const completionRate = (completedTasks.length / allTasks.length) * 40;
  score += completionRate;
  
  // 2. On-time completion (30 points)
  const onTimeCompleted = completedTasks.filter(task => {
    if (!task.dueDate || !task.completedAt) return true;
    return new Date(task.completedAt) <= new Date(task.dueDate);
  });
  const onTimeRate = (onTimeCompleted.length / (completedTasks.length || 1)) * 30;
  score += onTimeRate;
  
  // 3. High priority completion (20 points)
  const highPriorityCompleted = completedTasks.filter(t => 
    t.priority === 'urgent' || t.priority === 'high'
  );
  const highPriorityRate = (highPriorityCompleted.length / (completedTasks.length || 1)) * 20;
  score += highPriorityRate;
  
  // 4. No overdue tasks bonus (10 points)
  const overdueTasks = allTasks.filter(task => {
    if (!task.dueDate || task.status === 'completed') return false;
    return new Date(task.dueDate) < new Date();
  });
  const overdueBonus = overdueTasks.length === 0 ? 10 : Math.max(0, 10 - overdueTasks.length);
  score += overdueBonus;
  
  return Math.min(100, Math.round(score));
};

/**
 * ⚠️ OVERDUE RISK PREDICTION
 * Predicts tasks at risk of becoming overdue
 */
export const predictOverdueRisk = (task) => {
  const { dueDate, status, priority, createdAt } = task;
  
  if (!dueDate || status === 'completed') return { risk: 'none', score: 0 };
  
  const now = new Date();
  const due = new Date(dueDate);
  const created = new Date(createdAt);
  
  const daysUntilDue = Math.floor((due - now) / (1000 * 60 * 60 * 24));
  const daysSinceCreated = Math.floor((now - created) / (1000 * 60 * 60 * 24));
  
  let riskScore = 0;
  
  // Already overdue
  if (daysUntilDue < 0) return { risk: 'overdue', score: 100 };
  
  // Time pressure
  if (daysUntilDue === 0) riskScore += 40;
  else if (daysUntilDue === 1) riskScore += 30;
  else if (daysUntilDue <= 3) riskScore += 20;
  else if (daysUntilDue <= 7) riskScore += 10;
  
  // Task age vs. time remaining
  const progressRatio = daysSinceCreated / (daysSinceCreated + daysUntilDue);
  if (progressRatio < 0.3 && status === 'pending') riskScore += 30; // Little progress
  else if (progressRatio < 0.5 && status === 'pending') riskScore += 20;
  
  // Priority factor
  if (priority === 'urgent') riskScore += 20;
  else if (priority === 'high') riskScore += 10;
  
  // Status factor
  if (status === 'pending') riskScore += 10;
  
  // Determine risk level
  let risk = 'low';
  if (riskScore >= 70) risk = 'critical';
  else if (riskScore >= 50) risk = 'high';
  else if (riskScore >= 30) risk = 'medium';
  
  return { risk, score: riskScore, daysUntilDue };
};

/**
 * 📈 COMPLETION RATE ANALYTICS
 */
export const calculateCompletionRate = (tasks, period = 'week') => {
  const now = new Date();
  
  const periodTasks = tasks.filter(task => {
    const createdDate = new Date(task.createdAt);
    
    if (period === 'day') {
      return createdDate.toDateString() === now.toDateString();
    } else if (period === 'week') {
      const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
      return createdDate >= weekAgo;
    } else if (period === 'month') {
      return createdDate.getMonth() === now.getMonth() && 
             createdDate.getFullYear() === now.getFullYear();
    }
    return false;
  });
  
  const completed = periodTasks.filter(t => t.status === 'completed').length;
  const total = periodTasks.length;
  
  return {
    completed,
    total,
    rate: total > 0 ? ((completed / total) * 100).toFixed(1) : 0,
    period
  };
};

/**
 * 🎓 SMART TASK RECOMMENDATIONS
 * Suggests what to work on next
 */
export const getSmartRecommendations = (tasks) => {
  const pendingTasks = tasks.filter(t => t.status !== 'completed');
  
  if (pendingTasks.length === 0) {
    return {
      message: '🎉 All done! Great job!',
      recommendations: []
    };
  }
  
  // Score each task
  const scoredTasks = pendingTasks.map(task => {
    let score = 0;
    
    // Urgency
    if (task.dueDate) {
      const days = Math.floor((new Date(task.dueDate) - new Date()) / (1000 * 60 * 60 * 24));
      if (days < 0) score += 100;
      else if (days === 0) score += 80;
      else if (days === 1) score += 60;
      else if (days <= 3) score += 40;
      else if (days <= 7) score += 20;
    }
    
    // Priority
    const priorityScores = { urgent: 50, high: 30, medium: 15, low: 5 };
    score += priorityScores[task.priority] || 0;
    
    // Risk prediction
    const risk = predictOverdueRisk(task);
    score += risk.score * 0.3;
    
    return { ...task, recommendationScore: score };
  });
  
  // Sort by score
  const recommendations = scoredTasks
    .sort((a, b) => b.recommendationScore - a.recommendationScore)
    .slice(0, 5);
  
  return {
    message: '💡 Recommended tasks to work on:',
    recommendations: recommendations.map(t => ({
      id: t._id,
      title: t.title,
      priority: t.priority,
      dueDate: t.dueDate,
      reason: getRecommendationReason(t)
    }))
  };
};

/**
 * Get reason for recommendation
 */
const getRecommendationReason = (task) => {
  const risk = predictOverdueRisk(task);
  
  if (risk.risk === 'overdue') return '⚠️ Overdue - needs immediate attention';
  if (risk.risk === 'critical') return '🔴 High risk of becoming overdue';
  if (task.priority === 'urgent') return '🔥 Marked as urgent';
  if (risk.daysUntilDue === 0) return '📅 Due today';
  if (risk.daysUntilDue === 1) return '📅 Due tomorrow';
  if (task.priority === 'high') return '⭐ High priority task';
  
  return '✅ Good task to tackle next';
};
