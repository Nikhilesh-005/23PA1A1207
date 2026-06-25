
export function scheduleVehicles(tasks, mechanicHours) {
  const n = tasks.length;
  const W = Math.max(0, Math.floor(mechanicHours));

  // Initialize DP table grid filled with 0
  const dp = Array.from({ length: n + 1 }, () => new Array(W + 1).fill(0));

  // Build the DP grid bottom-up
  for (let i = 1; i <= n; i++) {
    const task = tasks[i - 1];

    const weight = Math.max(0, Math.floor(task.Duration || 0));
    const value = Math.max(0, Math.floor(task.Impact || 0));

    for (let w = 0; w <= W; w++) {
      if (weight > w) {
      
        dp[i][w] = dp[i - 1][w];
      } else {
        // Evaluate maximum: either exclude task or include task
        dp[i][w] = Math.max(
          dp[i - 1][w],
          dp[i - 1][w - weight] + value
        );
      }
    }
  }

  // Backtrack to find the specific tasks that were chosen
  const selectedTasks = [];
  let w = W;
  for (let i = n; i > 0 && w > 0; i--) {
    const task = tasks[i - 1];
    const weight = Math.max(0, Math.floor(task.Duration || 0));

    
    if (dp[i][w] !== dp[i - 1][w]) {
      selectedTasks.push(task);
      w -= weight;
    }
  }

  
  selectedTasks.reverse();

  const totalImpact = dp[n][W];
  const totalDuration = W - w;
  const remainingHours = w;

  return {
    selectedTasks,
    totalDuration,
    totalImpact,
    remainingHours
  };
}
