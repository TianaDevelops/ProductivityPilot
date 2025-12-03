import { Todo } from "@/lib/types";
import { Brain, Clock, Zap } from "lucide-react";

interface StatsCardProps {
  todos: Todo[];
}

export function StatsCard({ todos }: StatsCardProps) {
  const activeTodos = todos.filter(t => t.status !== 'completed');
  
  const totalTime = activeTodos.reduce((acc, t) => acc + t.timeEstimate, 0);
  const productiveCount = activeTodos.filter(t => t.type === 'productive').length;
  const busyCount = activeTodos.filter(t => t.type === 'busy').length;
  
  // Convert minutes to H:MM
  const hours = Math.floor(totalTime / 60);
  const mins = totalTime % 60;
  const timeDisplay = `${hours}h ${mins}m`;

  return (
    <div className="grid grid-cols-3 gap-4 mb-8">
      <div className="p-4 rounded-lg border border-border/50 bg-card/30 backdrop-blur-sm flex flex-col gap-1">
        <span className="text-xs text-muted-foreground uppercase tracking-wider font-mono flex items-center gap-2">
          <Clock className="w-3 h-3" /> Est. Time Required
        </span>
        <span className="text-2xl font-mono font-medium text-foreground">{timeDisplay}</span>
      </div>
      
      <div className="p-4 rounded-lg border border-blue-500/20 bg-blue-500/5 backdrop-blur-sm flex flex-col gap-1">
        <span className="text-xs text-blue-400 uppercase tracking-wider font-mono flex items-center gap-2">
          <Brain className="w-3 h-3" /> Deep Work
        </span>
        <span className="text-2xl font-mono font-medium text-foreground">{productiveCount} <span className="text-sm text-muted-foreground">Tasks</span></span>
      </div>

      <div className="p-4 rounded-lg border border-border/50 bg-card/30 backdrop-blur-sm flex flex-col gap-1">
        <span className="text-xs text-muted-foreground uppercase tracking-wider font-mono flex items-center gap-2">
          <Zap className="w-3 h-3" /> Busy Work
        </span>
        <span className="text-2xl font-mono font-medium text-foreground">{busyCount} <span className="text-sm text-muted-foreground">Tasks</span></span>
      </div>
    </div>
  );
}
