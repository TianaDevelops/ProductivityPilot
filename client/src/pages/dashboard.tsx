import { useState, useMemo } from "react";
import { Layout } from "@/components/layout";
import { TodoCard } from "@/components/todo-card";
import { StatsCard } from "@/components/stats-card";
import { AddTodoDialog } from "@/components/add-todo-dialog";
import { type Todo, type UpdateTodo } from "@shared/schema";
import { AnimatePresence } from "framer-motion";
import { SortAsc, Plus } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchTodos, updateTodo, deleteTodo } from "@/lib/api";
import { toast } from "sonner";

type SortOption = 'difficulty' | 'time' | 'default';
type FilterType = 'all' | 'productive' | 'busy';

export default function Dashboard() {
  const queryClient = useQueryClient();
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: todos = [], isLoading } = useQuery({
    queryKey: ['todos'],
    queryFn: fetchTodos,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: UpdateTodo }) => 
      updateTodo(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTodo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
      toast.success("Task deleted");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const toggleTodo = (id: string) => {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    const newStatus = todo.status === 'completed' ? 'pending' : 'completed';
    updateMutation.mutate({ id, updates: { status: newStatus } });
  };

  const filteredAndSortedTodos = useMemo(() => {
    let result = [...todos];

    if (filterType !== 'all') {
      result = result.filter(t => t.type === filterType);
    }

    if (sortBy === 'difficulty') {
      const difficultyWeight = { hard: 3, medium: 2, easy: 1 };
      result.sort((a, b) => difficultyWeight[b.difficulty] - difficultyWeight[a.difficulty]);
    } else if (sortBy === 'time') {
      result.sort((a, b) => b.timeEstimate - a.timeEstimate);
    } else {
      result.sort((a, b) => {
        if (a.status === 'completed' && b.status !== 'completed') return 1;
        if (a.status !== 'completed' && b.status === 'completed') return -1;
        return 0;
      });
    }

    return result;
  }, [todos, filterType, sortBy]);

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto text-center py-12">
          <div className="inline-block w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-muted-foreground">Loading command center...</p>
        </div>
      </Layout>
    );
  }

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
              data-testid="filter-all"
            >
              All
            </button>
            <button 
              onClick={() => setFilterType('productive')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${filterType === 'productive' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              data-testid="filter-productive"
            >
              Productive
            </button>
            <button 
              onClick={() => setFilterType('busy')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${filterType === 'busy' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              data-testid="filter-busy"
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
                data-testid="sort-select"
              >
                <option value="default">Default Sort</option>
                <option value="difficulty">Difficulty (Hardest First)</option>
                <option value="time">Time (Longest First)</option>
              </select>
              <SortAsc className="absolute right-2.5 top-2.5 w-4 h-4 text-muted-foreground pointer-events-none" />
            </div>
            
            <button 
              onClick={() => setDialogOpen(true)}
              className="p-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              data-testid="button-add-todo"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filteredAndSortedTodos.map((todo) => (
              <TodoCard 
                key={todo.id} 
                todo={todo} 
                onToggle={toggleTodo}
                onDelete={() => deleteMutation.mutate(todo.id)}
              />
            ))}
          </AnimatePresence>
          
          {filteredAndSortedTodos.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <p>No tasks found matching your filters.</p>
            </div>
          )}
        </div>

        <AddTodoDialog open={dialogOpen} onOpenChange={setDialogOpen} />
      </div>
    </Layout>
  );
}
