import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, User, Paperclip } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import OrderDetailsDialog from "./OrderDetailsDialog";
import { Order, ColumnType } from "./KanbanBoard";
import { productionStages } from "@/hooks/useKanbanOrders";
import { useOrderAttachments } from "@/hooks/useOrderAttachments";

interface OrderCardProps {
  order: Order;
  columnId: ColumnType;
  onMoveOrder: (orderId: string, fromColumn: ColumnType, toColumn: ColumnType) => void;
  onDragStart: (orderId: string) => void;
  onDragEnd: () => void;
  isDragging: boolean;
  orderIndex?: number;
}

const getPriorityColor = (priority: Order['priority']) => {
  const colors = {
    low: 'bg-muted text-muted-foreground',
    medium: 'bg-warning/10 text-warning-foreground',
    high: 'bg-destructive/10 text-destructive'
  };
  return colors[priority];
};

const getPriorityText = (priority: Order['priority']) => {
  const texts = {
    low: 'Низкий',
    medium: 'Средний',
    high: 'Высокий'
  };
  return texts[priority];
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

const formatDate = (dateString: string) => {
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short'
  }).format(new Date(dateString));
};

const formatOrderId = (numericId: number) => {
  return numericId.toString().padStart(6, '0');
};

const OrderCard = ({ order, columnId, onMoveOrder, onDragStart, onDragEnd, isDragging, orderIndex = 0 }: OrderCardProps) => {
  const [showDetails, setShowDetails] = useState(false);
  const { attachments } = useOrderAttachments(order.id);

  const handleDoubleClick = () => {
    const stageIds = productionStages.map(stage => stage.id as ColumnType);
    const currentIndex = stageIds.indexOf(columnId);
    const nextIndex = (currentIndex + 1) % stageIds.length;
    const nextColumn = stageIds[nextIndex];
    
    onMoveOrder(order.id, columnId, nextColumn);
  };

  const handleClick = () => {
    setShowDetails(true);
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', order.id);
    e.dataTransfer.setData('application/column', columnId);
    onDragStart(order.id);
  };

  const handleDragEnd = () => {
    onDragEnd();
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.9 }}
        animate={{ 
          opacity: isDragging ? 0.7 : 1, 
          y: 0, 
          scale: isDragging ? 0.95 : 1,
          rotate: isDragging ? 2 : 0
        }}
        whileHover={{ 
          y: -2,
          scale: 1.02,
          transition: { duration: 0.2, ease: [0.4, 0, 0.2, 1] }
        }}
        whileTap={{ scale: 0.98 }}
        transition={{
          type: "spring",
          stiffness: 260,
          damping: 20,
          delay: orderIndex * 0.05
        }}
        layoutId={`card-${order.id}`}
      >
        <Card 
          className={`kanban-card group cursor-pointer transition-all duration-300 
            bg-gradient-to-br from-card via-card to-primary/5 
            border-2 border-primary/10 hover:border-primary/20
            shadow-lg hover:shadow-2xl hover:shadow-primary/10
            ${isDragging ? 'opacity-50 scale-95 rotate-3 shadow-2xl border-primary/30' : ''}`}
          onDoubleClick={handleDoubleClick}
          onClick={handleClick}
          draggable
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <CardContent className="p-4 space-y-3">
            {/* Заголовок заказа */}
            <motion.div 
              className="flex items-start justify-between"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              <h4 className="font-display font-bold text-base tracking-tight leading-tight flex-1">
                {order.title}
              </h4>
              
              {/* Индикатор файлов */}
              {attachments && attachments.length > 0 && (
                <motion.div
                  className="flex items-center space-x-1 ml-2 text-muted-foreground"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 }}
                  whileHover={{ scale: 1.1 }}
                >
                  <Paperclip className="w-3 h-3" />
                  <span className="text-xs font-mono">{attachments.length}</span>
                </motion.div>
              )}
            </motion.div>

            {/* Клиент */}
            <motion.p 
              className="text-muted-foreground font-body text-sm leading-relaxed"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
            >
              {order.client}
            </motion.p>

            {/* Описание (если есть) */}
            {order.description && (
              <motion.p 
                className="text-muted-foreground font-body text-sm leading-relaxed line-clamp-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                {order.description}
              </motion.p>
            )}

            {/* Стоимость и дата */}
            <motion.div 
              className="flex items-center justify-between pt-2 border-t border-card-border"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                <motion.div 
                  className="flex items-center space-x-1"
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <span className="font-display font-bold text-primary">
                    {formatCurrency(order.value)}
                  </span>
                  <span className="text-muted-foreground font-bold">₽</span>
                </motion.div>
                
                <motion.div 
                  className="flex items-center space-x-1"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <Clock className="w-3 h-3" />
                  <span className="font-body">
                    {formatDate(order.dueDate)}
                  </span>
                </motion.div>
              </div>
            </motion.div>

            {/* Исполнитель */}
            <motion.div 
              className="flex items-center space-x-2 pt-1"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.35 }}
            >
              <User className="w-3 h-3 text-muted-foreground" />
              <span className="text-xs font-body text-muted-foreground">
                {order.assignee}
              </span>
            </motion.div>

            {/* Прогресс по этапам производства */}
            <motion.div 
              className="flex items-center justify-center space-x-1 pt-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              {productionStages.map((stage, index) => {
                const isCompleted = stage.order < order.currentStage;
                const isCurrent = stage.order === order.currentStage;
                
                return (
                  <motion.div
                    key={stage.id}
                    className={`w-2 h-2 rounded-sm transition-all duration-300 ${
                      isCompleted 
                        ? 'bg-green-500 shadow-sm' 
                        : isCurrent
                        ? 'bg-orange-400 shadow-sm animate-pulse'
                        : 'bg-muted border border-muted-foreground/20'
                    } hover:scale-110`}
                    title={stage.name}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ 
                      delay: 0.5 + index * 0.05, 
                      type: "spring", 
                      stiffness: 200 
                    }}
                    whileHover={{ scale: 1.2 }}
                  />
                );
              })}
            </motion.div>

            {/* Приоритет и ID заказа внизу */}
            <motion.div 
              className="flex justify-between items-center pt-1"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Badge 
                  variant="secondary" 
                  className={`${getPriorityColor(order.priority)} text-xs font-display font-bold`}
                >
                  {getPriorityText(order.priority)}
                </Badge>
              </motion.div>
              <motion.span 
                className="text-xs text-muted-foreground/60 font-mono"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                #{formatOrderId(order.numericId)}
              </motion.span>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>

      <OrderDetailsDialog 
        order={order}
        isOpen={showDetails}
        onClose={() => setShowDetails(false)}
      />
    </>
  );
};

export default OrderCard;