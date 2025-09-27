import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Calendar, User, FileText, Tag, CheckCircle, Clock, Building, Banknote } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
interface Task {
  id_zadachi: number;
  uuid_zadachi: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  due_date: string;
  created_at: string;
  completed_at?: string;
  responsible_user_name?: string;
  responsible_user_id?: string;
  order_title?: string;
  zakaz_id?: number;
  salary?: number;
}
interface TaskDetailsDialogProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onTaskUpdated?: () => void;
}
const getPriorityColor = (priority: string) => {
  const colors = {
    low: 'bg-muted text-muted-foreground',
    medium: 'bg-warning/10 text-warning-foreground',
    high: 'bg-destructive/10 text-destructive'
  };
  return colors[priority as keyof typeof colors] || 'bg-muted text-muted-foreground';
};
const getPriorityText = (priority: string) => {
  const texts = {
    low: 'Низкий',
    medium: 'Средний',
    high: 'Высокий'
  };
  return texts[priority as keyof typeof texts] || priority;
};
const getStatusColor = (status: string) => {
  const colors = {
    pending: 'bg-warning text-warning-foreground',
    in_progress: 'bg-status-progress text-white',
    completed: 'bg-status-done text-white'
  };
  return colors[status as keyof typeof colors] || 'bg-muted text-muted-foreground';
};
const getStatusText = (status: string) => {
  const texts = {
    pending: 'Ожидает',
    in_progress: 'В работе',
    completed: 'Выполнено'
  };
  return texts[status as keyof typeof texts] || status;
};
const formatDate = (dateString: string) => {
  if (!dateString) return '—';
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(dateString));
};
const TaskDetailsDialog = ({
  task,
  isOpen,
  onClose,
  onTaskUpdated
}: TaskDetailsDialogProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isCompleting, setIsCompleting] = useState(false);
  if (!task) return null;
  const handleCompleteTask = async () => {
    setIsCompleting(true);
    try {
      console.log('Completing task:', task.id_zadachi, 'responsible_user_id:', task.responsible_user_id, 'salary:', task.salary);
      
      // Update task status and completion date
      const { error: taskError } = await supabase
        .from('zadachi')
        .update({
          completed_at: new Date().toISOString(),
          status: 'completed'
        })
        .eq('id_zadachi', task.id_zadachi);

      if (taskError) throw taskError;

      // Update responsible user's salary if task has salary and responsible user
      if (task.responsible_user_id && task.salary && task.salary > 0) {
        console.log('Updating salary for user:', task.responsible_user_id);
        
        // Get current user salary and completed tasks
        const { data: userData, error: userFetchError } = await supabase
          .from('users')
          .select('salary, completed_tasks')
          .eq('uuid_user', task.responsible_user_id)
          .single();

        if (userFetchError) {
          console.error('Error fetching user salary:', userFetchError);
        } else {
          const currentSalary = userData?.salary || 0;
          const newSalary = currentSalary + task.salary;
          console.log('Current salary:', currentSalary, 'Adding:', task.salary, 'New salary:', newSalary);

          // Get current completed tasks array
          const currentCompletedTasks = (userData as any)?.completed_tasks || [];
          const newCompletedTask = {
            task_id: task.id_zadachi,
            payment: task.salary
          };
          const updatedCompletedTasks = [...currentCompletedTasks, newCompletedTask];

          // Update user salary and completed tasks
          const { data: updateData, error: salaryUpdateError } = await supabase
            .from('users')
            .update({ 
              salary: newSalary,
              completed_tasks: updatedCompletedTasks
            } as any)
            .eq('uuid_user', task.responsible_user_id)
            .select();

          if (salaryUpdateError) {
            console.error('Error updating user salary:', salaryUpdateError);
          } else if (!updateData || updateData.length === 0) {
            console.error('No rows were updated - check RLS policies or user permissions');
          } else {
            console.log('Salary updated successfully:', updateData[0]);
            // Invalidate all queries that might show user data
            queryClient.invalidateQueries({ queryKey: ['users'] });
            queryClient.invalidateQueries({ queryKey: ['workers'] });
            queryClient.invalidateQueries({ queryKey: ['zadachi'] });
          }
        }
      } else {
        console.log('No salary update needed - missing user_id or salary');
      }

      toast({
        title: "Задача завершена",
        description: task.salary && task.salary > 0 
          ? `Задача выполнена. Зарплата увеличена на ${task.salary} ₽`
          : "Задача успешно помечена как выполненная."
      });
      
      onTaskUpdated?.();
      onClose();
    } catch (error) {
      console.error('Error completing task:', error);
      toast({
        variant: "destructive",
        title: "Ошибка",
        description: "Не удалось завершить задачу. Попробуйте еще раз."
      });
    } finally {
      setIsCompleting(false);
    }
  };
  const isCompleted = task.status === 'completed' || task.completed_at;
  return <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[800px] max-w-[95vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display font-bold text-2xl tracking-tight">
            {task.title}
          </DialogTitle>
          <div className="flex items-center space-x-2">
            <Badge variant="secondary" className={`${getPriorityColor(task.priority)} font-display font-bold`}>
              {getPriorityText(task.priority)} приоритет
            </Badge>
            <Badge variant="secondary" className={`${getStatusColor(task.status)} font-medium`}>
              {getStatusText(task.status)}
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-6 mt-6">
          {/* Основная информация */}
          <Card>
            <CardHeader>
              <CardTitle className="font-display font-bold text-lg">Информация о задаче</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                {task.order_title && <div className="flex items-center space-x-3">
                    <Building className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Заказ</p>
                      <p className="font-semibold">{task.order_title}</p>
                    </div>
                  </div>}

                <div className="flex items-center space-x-3">
                  <Banknote className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Зарплата</p>
                    <p className="font-semibold">{task.salary ? `${task.salary} ₽` : '—'}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <User className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Ответственный</p>
                    <p className="font-semibold">{task.responsible_user_name || '—'}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Calendar className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Срок выполнения</p>
                    <p className="font-semibold">{formatDate(task.due_date)}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Clock className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Создана</p>
                    <p className="font-semibold">{formatDate(task.created_at)}</p>
                  </div>
                </div>

                {task.completed_at && <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Завершена</p>
                      <p className="font-semibold text-green-600">{formatDate(task.completed_at)}</p>
                    </div>
                  </div>}
              </div>

              {task.description && <div className="pt-4 border-t">
                  <div className="flex items-start space-x-3">
                    <FileText className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Описание</p>
                      <p className="text-sm leading-relaxed mt-1">{task.description}</p>
                    </div>
                  </div>
                </div>}
            </CardContent>
          </Card>
        </div>

        {/* Действия */}
        <div className="flex justify-end space-x-3 pt-6 border-t">
          <Button variant="outline" onClick={onClose}>
            Закрыть
          </Button>
          {!isCompleted && (
            <Button 
              onClick={handleCompleteTask}
              disabled={isCompleting}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              {isCompleting ? "Завершение..." : "Завершить задачу"}
            </Button>
          )}
        </div>
        
      </DialogContent>
    </Dialog>;
};
export default TaskDetailsDialog;