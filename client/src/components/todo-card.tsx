import { type Todo } from "@shared/schema";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Clock, Brain, Zap, CheckCircle2, User, Bot, Users, Trash2 } from "lucide-react";

interface TodoCardProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: () => void;
}

export function TodoCard({ todo, onToggle, onDelete }: TodoCardProps) {
  const isCompleted = todo.status === 'completed';

  const difficultyColor = {
    easy: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    hard: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  };

  const assigneeIcon = {
    me: <User className="w-3 h-3" />,
    ai: <Bot className="w-3 h-3" />,
    delegate: <Users className="w-3 h-3" />,
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={cn(
        "group relative p-4 rounded-lg border border-border/50 bg-card/50 backdrop-blur-sm hover:border-primary/50 transition-colors",
        isCompleted && "opacity-60"
      )}
      data-testid={`todo-card-${todo.id}`}
    >
      <div className="flex items-start gap-4">
        <button
          onClick={() => onToggle(todo.id)}
          className={cn(
            "mt-1 w-5 h-5 rounded-full border flex items-center justify-center transition-colors",
            isCompleted 
              ? "bg-primary border-primary text-primary-foreground" 
              : "border-muted-foreground/30 hover:border-primary/50 text-transparent"
          )}
          data-testid={`button-toggle-${todo.id}`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
        </button>
        
        <div className="flex-1 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className={cn(
              "font-medium leading-none transition-all",
              isCompleted && "line-through text-muted-foreground"
            )} data-testid={`text-title-${todo.id}`}>
              {todo.title}
            </h3>
            <span className={cn(
              "text-[10px] uppercase tracking-wider font-mono px-1.5 py-0.5 rounded border",
              difficultyColor[todo.difficulty]
            )} data-testid={`badge-difficulty-${todo.id}`}>
              {todo.difficulty}
            </span>
          </div>
          
          {todo.description && (
            <p className="text-sm text-muted-foreground line-clamp-2" data-testid={`text-description-${todo.id}`}>
              {todo.description}
            </p>
          )}

          <div className="flex items-center gap-3 text-xs text-muted-foreground pt-2">
            <div className="flex items-center gap-1.5 font-mono" data-testid={`text-time-${todo.id}`}>
              <Clock className="w-3.5 h-3.5" />
              <span>{todo.timeEstimate}m</span>
            </div>
            
            <div className={cn(
              "flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wide border",
              todo.type === 'productive' 
                ? "bg-blue-500/10 text-blue-400 border-blue-500/20" 
                : "bg-slate-500/10 text-slate-400 border-slate-500/20"
            )} data-testid={`badge-type-${todo.id}`}>
              {todo.type === 'productive' ? <Brain className="w-3 h-3" /> : <Zap className="w-3 h-3" />}
              {todo.type}
            </div>

            <div className="flex items-center gap-1.5 ml-auto bg-secondary/50 px-2 py-0.5 rounded border border-border/50" data-testid={`badge-assignee-${todo.id}`}>
              {assigneeIcon[todo.assignee]}
              <span className="capitalize">{todo.assignee === 'me' ? 'Me' : todo.assignee === 'ai' ? 'AI Agent' : 'Delegated'}</span>
            </div>

            <button
              onClick={onDelete}
              className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-destructive/20 rounded text-destructive"
              data-testid={`button-delete-${todo.id}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
