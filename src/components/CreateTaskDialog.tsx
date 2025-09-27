import { useState } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CreateTaskDialogProps {
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const CreateTaskDialog = ({ trigger, open, onOpenChange }: CreateTaskDialogProps = {}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = open !== undefined;
  const dialogOpen = isControlled ? open : internalOpen;
  const setDialogOpen = isControlled ? onOpenChange! : setInternalOpen;
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<string>("");
  const [responsibleUser, setResponsibleUser] = useState<string>("");
  const [selectedOrder, setSelectedOrder] = useState<string>("");
  const [dueDate, setDueDate] = useState("");
  const [salary, setSalary] = useState("");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch users for responsible selection
  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('users')
        .select('uuid_user, full_name, role')
        .order('full_name');
      if (error) throw error;
      return data;
    },
  });

  // Fetch orders for order selection
  const { data: orders } = useQuery({
    queryKey: ['zakazi'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('zakazi')
        .select('id_zakaza, title, client_name')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: async (taskData: any) => {
      // Get the next ID
      const { data: lastTask } = await supabase
        .from('zadachi')
        .select('id_zadachi')
        .order('id_zadachi', { ascending: false })
        .limit(1)
        .maybeSingle();

      const nextId = lastTask ? lastTask.id_zadachi + 1 : 1;

      // Create the task with the zakaz_id foreign key
      const { data: newTask, error: taskError } = await supabase
        .from('zadachi')
        .insert([{
          ...taskData,
          id_zadachi: nextId,
        }])
        .select()
        .single();

      if (taskError) throw taskError;

      // Update the zakaz vse_zadachi array with the new task ID
      if (taskData.zakaz_id) {
        // Get current zakaz to retrieve existing vse_zadachi array
        const { data: currentZakaz, error: zakazError } = await supabase
          .from('zakazi')
          .select('vse_zadachi')
          .eq('id_zakaza', taskData.zakaz_id)
          .single();

        if (zakazError) throw zakazError;

        // Add new task ID to the array
        const currentTasks = currentZakaz?.vse_zadachi || [];
        const updatedTasks = [...currentTasks, nextId];

        // Update zakaz with new task array
        const { error: updateError } = await supabase
          .from('zakazi')
          .update({ vse_zadachi: updatedTasks })
          .eq('id_zakaza', taskData.zakaz_id);

        if (updateError) throw updateError;
      }

      return newTask;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['zadachi'] });
      queryClient.invalidateQueries({ queryKey: ['zakazi'] });
      queryClient.invalidateQueries({ queryKey: ['zakazi-kanban'] });
      queryClient.invalidateQueries({ queryKey: ['orderTasks'] });
      toast({
        title: "Задача создана",
        description: "Новая задача успешно добавлена и привязана к заказу",
      });
      setDialogOpen(false);
      // Reset form
      setTitle("");
      setDescription("");
      setPriority("");
      setResponsibleUser("");
      setSelectedOrder("");
      setDueDate("");
      setSalary("");
    },
    onError: (error) => {
      toast({
        title: "Ошибка",
        description: "Не удалось создать задачу",
        variant: "destructive",
      });
      console.error('Error creating task:', error);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title || !dueDate || !selectedOrder || !salary || !responsibleUser) {
      toast({
        title: "Ошибка",
        description: "Заполните обязательные поля (название, заказ, ответственный, срок, зарплата)",
        variant: "destructive",
      });
      return;
    }

    createTaskMutation.mutate({
      title,
      description,
      priority: priority || 'medium',
      responsible_user_id: responsibleUser || null,
      due_date: dueDate,
      author_id: null, // Remove auth requirement for now
      zakaz_id: parseInt(selectedOrder),
      salary: parseFloat(salary) || 0,
    });
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      {trigger && (
        <DialogTrigger asChild>
          {trigger}
        </DialogTrigger>
      )}
      {!trigger && !isControlled && (
        <DialogTrigger asChild>
          <Button className="micro-lift">
            <Plus className="h-4 w-4 mr-2" />
            Новая задача
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-display text-xl font-bold">
            Создать новую задачу
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">Название задачи *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Введите название задачи"
              required
            />
          </div>
          
          <div>
            <Label htmlFor="description">Описание</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Введите описание задачи"
              rows={3}
            />
          </div>
          
          <div>
            <Label htmlFor="order">Заказ *</Label>
            <Select value={selectedOrder} onValueChange={setSelectedOrder}>
              <SelectTrigger>
                <SelectValue placeholder="Выберите заказ" />
              </SelectTrigger>
              <SelectContent>
                {orders?.map((order) => (
                  <SelectItem key={order.id_zakaza} value={order.id_zakaza.toString()}>
                    {order.title} - {order.client_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="priority">Приоритет</Label>
            <Select value={priority} onValueChange={setPriority}>
              <SelectTrigger>
                <SelectValue placeholder="Выберите приоритет" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Низкий</SelectItem>
                <SelectItem value="medium">Средний</SelectItem>
                <SelectItem value="high">Высокий</SelectItem>
                <SelectItem value="urgent">Срочно</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="responsible">Ответственный *</Label>
            <Select value={responsibleUser} onValueChange={setResponsibleUser} required>
              <SelectTrigger>
                <SelectValue placeholder="Выберите ответственного" />
              </SelectTrigger>
              <SelectContent>
                {users?.map((user) => {
                  const roleLabels: Record<string, string> = {
                    'admin': 'Администратор',
                    'manager': 'Менеджер',
                    'edger': 'Кромление',
                    'otk': 'ОТК',
                    'packer': 'Упаковщик',
                    'painter': 'Маляр',
                    'grinder': 'Шлифовка',
                    'additive': 'Присадка',
                    'sawyer': 'Распил',
                  };
                  
                  return (
                    <SelectItem key={user.uuid_user} value={user.uuid_user}>
                      {user.full_name} ({roleLabels[user.role] || user.role})
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="salary">Зарплата *</Label>
            <Input
              id="salary"
              type="number"
              step="0.01"
              min="0"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              placeholder="Введите размер зарплаты"
              required
            />
          </div>
          
          <div>
            <Label htmlFor="dueDate">Срок выполнения *</Label>
            <Input
              id="dueDate"
              type="datetime-local"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              required
            />
          </div>
          
           <div className="flex justify-end gap-3">
             <Button
               type="button"
               variant="outline"
               onClick={() => setDialogOpen(false)}
             >
               Отмена
             </Button>
            <Button 
              type="submit" 
              disabled={createTaskMutation.isPending}
            >
              {createTaskMutation.isPending ? "Создание..." : "Создать задачу"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};