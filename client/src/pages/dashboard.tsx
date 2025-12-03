import { useState, useMemo } from "react";
import { Layout } from "@/components/layout";
import { TodoCard } from "@/components/todo-card";
import { StatsCard } from "@/components/stats-card";
import { mockTodos } from "@/lib/mockData";
import { Todo, Type, Assignee } from "@/lib/types";
import { AnimatePresence, motion } from "framer-motion";
import { Filter, SortAsc, Plus } from "lucide-react";

type SortOption = 'difficulty' | 'time' | 'default';

export default function Dashboard() {
  const [todos, setTodos] = useState<Todo[]>(mockTodos);
  const [filterType, setFilterType] = useState<Type | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('default');

  const toggleTodo = (id: string) => {
    setTodos(prev => prev.map(t => 
      t.id === id ? { ...t, status: t.status === 'completed' ? 'pending' : 'completed' } : t
    ));
  };

  const filteredAndSortedTodos = useMemo(() => {
    let result = [...todos];

    // Filter
    if (filterType !== 'all') {
      result = result.filter(t => t.type === filterType);
    }

    // Sort
    if (sortBy === 'difficulty') {
      const difficultyWeight = { hard: 3, medium: 2, easy: 1 };
      result.sort((a, b) => difficultyWeight[b.difficulty] - difficultyWeight[a.difficulty]);
    } else if (sortBy === 'time') {
      result.sort((a, b) => b.timeEstimate - a.timeEstimate);
    } else {
      // Default: Completed at bottom
      result.sort((a, b) => {
        if (a.status === 'completed' && b.status !== 'completed') return 1;
        if (a.status !== 'completed' && b.status === 'completed') return -1;
        return 0;
      });
    }

    return result;
  }, [todos, filterType, sortBy]);

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-8 space-y-4">
          <h2 className="text-3xl font-light text-foreground">Operational Overview</h2>
          <p className="text-muted-foreground">Manage your cognitive load. Prioritize impact over activity.</p>
        </div>

        <StatsCard todos={todos} />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 sticky top-20 z-40 py-4 bg-background/80 backdrop-blur-xl border-b border-border/50 -mx-6 px-6 sm:mx-0 sm:px-0 sm:bg-transparent sm:border-none sm:backdrop-blur-none">
          <div className="flex items-center gap-2 p-1 bg-card border border-border rounded-lg">
            <button 
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${filterType === 'all' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              All
            </button>
            <button 
              onClick={() => setFilterType('productive')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${filterType === 'productive' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Productive
            </button>
            <button 
              onClick={() => setFilterType('busy')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${filterType === 'busy' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Busy Work
            </button>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-none">
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full sm:w-40 appearance-none bg-card border border-border text-foreground text-sm rounded-lg px-3 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="default">Default Sort</option>
                <option value="difficulty">Difficulty (Hardest First)</option>
                <option value="time">Time (Longest First)</option>
              </select>
              <SortAsc className="absolute right-2.5 top-2.5 w-4 h-4 text-muted-foreground pointer-events-none" />
            </div>
            
            <button className="p-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filteredAndSortedTodos.map((todo) => (
              <TodoCard key={todo.id} todo={todo} onToggle={toggleTodo} />
            ))}
          </AnimatePresence>
          
          {filteredAndSortedTodos.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <p>No tasks found matching your filters.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
