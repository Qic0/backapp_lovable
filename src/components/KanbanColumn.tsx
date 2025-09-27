import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Edit2, Check, X } from "lucide-react";
import OrderCard from "./OrderCard";
import { Order, ColumnType } from "./KanbanBoard";

interface KanbanColumnProps {
  column: {
    id: ColumnType;
    title: string;
    count: number;
  };
  orders: Order[];
  onMoveOrder: (orderId: string, fromColumn: ColumnType, toColumn: ColumnType) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, toColumn: ColumnType) => void;
  onUpdateColumnTitle: (columnId: ColumnType, newTitle: string) => void;
  draggedOrder: string | null;
  onDragStart: (orderId: string) => void;
  onDragEnd: () => void;
  columnIndex?: number;
}

const getColumnStatusColor = (columnId: ColumnType) => {
  const colors = {
    new: 'bg-status-new/10 text-status-new border-status-new/20',
    progress: 'bg-status-progress/10 text-status-progress border-status-progress/20',
    review: 'bg-status-review/10 text-status-review border-status-review/20',
    done: 'bg-status-done/10 text-status-done border-status-done/20'
  };
  return colors[columnId];
};

const KanbanColumn = ({ 
  column, 
  orders, 
  onMoveOrder, 
  onDragOver, 
  onDrop, 
  onUpdateColumnTitle, 
  draggedOrder, 
  onDragStart, 
  onDragEnd,
  columnIndex = 0
}: KanbanColumnProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(column.title);

  const handleSave = () => {
    if (editTitle.trim()) {
      onUpdateColumnTitle(column.id, editTitle.trim());
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditTitle(column.title);
    setIsEditing(false);
  };

  const isDraggedOver = draggedOrder && orders.some(order => order.id === draggedOrder);

  const cardVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: (index: number) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        delay: index * 0.1,
        duration: 0.4
      }
    })
  };

  const headerVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5
      }
    }
  };

  const statsVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        delay: 0.2,
        duration: 0.4
      }
    }
  };

  return (
    <motion.div 
      className={`kanban-column transition-all duration-300 ${
        isDraggedOver ? 'ring-2 ring-primary/20 bg-primary/5' : ''
      }`}
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, column.id)}
      initial="hidden"
      animate="visible"
      whileHover={{ 
        boxShadow: "0 8px 25px -8px rgba(0,0,0,0.1)",
        transition: { duration: 0.2 }
      }}
    >
      <motion.div 
        className="flex items-center justify-between mb-6"
        variants={headerVariants}
      >
        <div className="flex-1 text-center">
          {isEditing ? (
            <motion.div 
              className="flex items-center gap-2 mb-2"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              <Input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="font-display font-bold text-lg"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSave();
                  if (e.key === 'Escape') handleCancel();
                }}
                autoFocus
              />
              <motion.button 
                onClick={handleSave}
                className="p-1 text-green-600 hover:bg-green-100 rounded"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <Check size={16} />
              </motion.button>
              <motion.button 
                onClick={handleCancel}
                className="p-1 text-red-600 hover:bg-red-100 rounded"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <X size={16} />
              </motion.button>
            </motion.div>
          ) : (
            <div className="relative mb-2 group">
              <motion.h3 
                className="font-display font-bold text-lg tracking-tight"
                layoutId={`title-${column.id}`}
              >
                {column.title}
              </motion.h3>
              <motion.button
                onClick={() => setIsEditing(true)}
                className="absolute right-0 top-0 opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-foreground transition-all"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <Edit2 size={14} />
              </motion.button>
            </div>
          )}
          <motion.div 
            className="space-y-2"
            variants={statsVariants}
          >
            <motion.div 
              className="text-center text-lg font-display font-bold text-foreground/80"
              key={orders.reduce((sum, order) => sum + order.value, 0)}
              initial={{ scale: 1.1, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              {orders.reduce((sum, order) => sum + order.value, 0).toLocaleString('ru-RU')}
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.2 }}
            >
              <Badge variant="secondary" className={`${getColumnStatusColor(column.id)} font-display font-bold`}>
                {column.count} {column.count === 1 ? 'заказ' : 'заказов'}
              </Badge>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>

      <motion.div 
        className="space-y-3 min-h-[200px]"
        initial="hidden"
        animate="visible"
      >
        {orders.map((order, index) => (
          <motion.div
            key={order.id}
            variants={cardVariants}
            custom={index}
            layout
            layoutId={order.id}
          >
            <OrderCard
              order={order}
              columnId={column.id}
              onMoveOrder={onMoveOrder}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              isDragging={draggedOrder === order.id}
              orderIndex={index}
            />
          </motion.div>
        ))}
        
        {orders.length === 0 && (
          <motion.div 
            className="text-center py-12 text-muted-foreground"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <p className="font-body text-base">Нет заказов в этой колонке</p>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default KanbanColumn;