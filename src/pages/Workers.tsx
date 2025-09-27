import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import { DataTable } from "@/components/DataTable";
import { WorkerDetailsDialog } from "@/components/WorkerDetailsDialog";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Plus, RefreshCw, UserPlus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

const Workers = () => {
  const [selectedWorker, setSelectedWorker] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: workers, isLoading, refetch } = useQuery({
    queryKey: ['workers', 'users'],
    queryFn: async () => {
      // First, get all users with their completed_tasks
      const { data: users, error: usersError } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (usersError) throw usersError;
      if (!users) return [];

      // For each user with completed_tasks, fetch task and order details
      const enrichedUsers = await Promise.all(
        users.map(async (user) => {
          if (!user.completed_tasks || user.completed_tasks.length === 0) {
            return user;
          }

          // Get task IDs from completed_tasks
          const taskIds = user.completed_tasks.map((task: any) => task.task_id);
          
          // Fetch task details with order information
          const { data: tasks, error: tasksError } = await supabase
            .from('zadachi')
            .select(`
              id_zadachi,
              title,
              completed_at,
              zakaz_id,
              zakazi!inner(title)
            `)
            .in('id_zadachi', taskIds);

          if (tasksError) {
            console.error('Error fetching task details:', tasksError);
            return user;
          }

          // Enrich completed_tasks with task and order names
          const enrichedCompletedTasks = user.completed_tasks.map((completedTask: any) => {
            const taskDetails = tasks?.find(task => task.id_zadachi === completedTask.task_id);
            return {
              ...completedTask,
              task_title: taskDetails?.title,
              order_title: taskDetails?.zakazi?.title,
              completed_date: taskDetails?.completed_at
            };
          });

          return {
            ...user,
            completed_tasks: enrichedCompletedTasks
          };
        })
      );

      return enrichedUsers;
    },
  });

  const columns = [
    { 
      key: 'avatar', 
      header: 'Фото',
      render: (value: string, row: any) => (
        <Avatar className="h-10 w-10">
          <AvatarImage src={row.avatar_url} alt={row.full_name} />
          <AvatarFallback className="bg-primary/10 text-primary font-display font-semibold">
            {row.full_name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2) || '?'}
          </AvatarFallback>
        </Avatar>
      )
    },
    { key: 'full_name', header: 'ФИО' },
    { key: 'email', header: 'Email' },
    { key: 'phone', header: 'Телефон', render: (value: string) => value || '—' },
    { 
      key: 'role', 
      header: 'Роль',
      render: (value: string) => {
        const roleConfig: Record<string, { label: string; variant: string; className: string; hoverClassName: string }> = {
          'admin': { 
            label: 'Администратор', 
            variant: 'default', 
            className: 'bg-red-500/10 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800',
            hoverClassName: 'hover:bg-red-500/10 hover:text-red-700 dark:hover:text-red-300'
          },
          'manager': { 
            label: 'Менеджер', 
            variant: 'secondary', 
            className: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
            hoverClassName: 'hover:bg-blue-500/10 hover:text-blue-700 dark:hover:text-blue-300'
          },
          'edger': { 
            label: 'Кромление', 
            variant: 'outline', 
            className: 'bg-green-500/10 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800',
            hoverClassName: 'hover:bg-green-500/10 hover:text-green-700 dark:hover:text-green-300'
          },
          'otk': { 
            label: 'ОТК', 
            variant: 'outline', 
            className: 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
            hoverClassName: 'hover:bg-purple-500/10 hover:text-purple-700 dark:hover:text-purple-300'
          },
          'packer': { 
            label: 'Упаковщик', 
            variant: 'outline', 
            className: 'bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800',
            hoverClassName: 'hover:bg-orange-500/10 hover:text-orange-700 dark:hover:text-orange-300'
          },
          'painter': { 
            label: 'Маляр', 
            variant: 'outline', 
            className: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800',
            hoverClassName: 'hover:bg-cyan-500/10 hover:text-cyan-700 dark:hover:text-cyan-300'
          },
          'grinder': { 
            label: 'Шлифовка', 
            variant: 'outline', 
            className: 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800',
            hoverClassName: 'hover:bg-yellow-500/10 hover:text-yellow-700 dark:hover:text-yellow-300'
          },
          'additive': { 
            label: 'Присадка', 
            variant: 'outline', 
            className: 'bg-pink-500/10 text-pink-700 dark:text-pink-300 border-pink-200 dark:border-pink-800',
            hoverClassName: 'hover:bg-pink-500/10 hover:text-pink-700 dark:hover:text-pink-300'
          },
          'sawyer': { 
            label: 'Распил', 
            variant: 'outline', 
            className: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
            hoverClassName: 'hover:bg-indigo-500/10 hover:text-indigo-700 dark:hover:text-indigo-300'
          },
        };
        
        const config = roleConfig[value] || { 
          label: value, 
          variant: 'outline', 
          className: 'bg-gray-500/10 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-800',
          hoverClassName: 'hover:bg-gray-500/10 hover:text-gray-700 dark:hover:text-gray-300'
        };
        
        return (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <Badge className={`${config.className} ${config.hoverClassName} transition-all duration-300`}>
              {config.label}
            </Badge>
          </motion.div>
        );
      }
    },
    { key: 'salary', header: 'Зарплата' },
    { key: 'created_at', header: 'Дата создания' },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.3,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <motion.main 
        className="pt-14"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <div className="max-w-7xl mx-auto purposeful-space">
          <motion.div 
            className="flex items-center justify-between mb-8"
            variants={itemVariants}
          >
            <motion.div variants={itemVariants}>
              <motion.h1 
                className="text-display text-4xl font-bold tracking-tight mb-2"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
              >
                Сотрудники
              </motion.h1>
              <motion.p 
                className="text-muted-foreground text-lg"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                Управление командой и персоналом
              </motion.p>
            </motion.div>
            <motion.div 
              className="flex gap-3"
              variants={itemVariants}
            >
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => refetch()}
                  className="micro-lift"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Обновить
                </Button>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button className="micro-lift">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Пригласить
                </Button>
              </motion.div>
            </motion.div>
          </motion.div>
          
          <motion.div variants={itemVariants}>
            <DataTable
              title="Команда"
              data={workers || []}
              columns={columns}
              loading={isLoading}
              emptyMessage="Сотрудники не найдены."
              onRowClick={(worker) => {
                setSelectedWorker(worker);
                setDialogOpen(true);
              }}
            />
          </motion.div>

          <WorkerDetailsDialog
            worker={selectedWorker}
            open={dialogOpen}
            onOpenChange={setDialogOpen}
          />
        </div>
      </motion.main>
    </div>
  );
};

export default Workers;