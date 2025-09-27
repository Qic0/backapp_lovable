import { useState } from "react";
import { motion } from "framer-motion";
import KanbanColumn from "./KanbanColumn";
import { useKanbanOrders, type KanbanOrder, type ColumnType, productionStages } from "@/hooks/useKanbanOrders";

export type { KanbanOrder as Order, ColumnType };

const KanbanBoard = () => {
  const {
    orders,
    isLoading,
    updateOrderStatus
  } = useKanbanOrders();

  const [draggedOrder, setDraggedOrder] = useState<string | null>(null);

  // Используем этапы производства для колонок
  const columns = productionStages.map(stage => ({
    id: stage.id as ColumnType,
    title: stage.name,
    count: orders[stage.id as ColumnType]?.length || 0
  }));

  const updateColumnTitle = (columnId: ColumnType, newTitle: string) => {
    // Заголовки этапов производства нельзя изменить
    console.log('Production stage titles cannot be changed');
  };
  const moveOrder = async (orderId: string, fromColumn: ColumnType, toColumn: ColumnType) => {
    try {
      await updateOrderStatus(orderId, toColumn);
    } catch (error) {
      console.error('Failed to update order status:', error);
    }
  };
  const handleDragStart = (orderId: string) => {
    setDraggedOrder(orderId);
  };
  const handleDragEnd = () => {
    setDraggedOrder(null);
  };
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };
  const handleDrop = (e: React.DragEvent, toColumn: ColumnType) => {
    e.preventDefault();
    const orderId = e.dataTransfer.getData('text/plain');
    const fromColumn = e.dataTransfer.getData('application/column') as ColumnType;
    if (fromColumn && fromColumn !== toColumn) {
      moveOrder(orderId, fromColumn, toColumn);
    }
    setDraggedOrder(null);
  };
  if (isLoading) {
    return (
      <motion.div 
        className="purposeful-space"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="mb-12 text-center editorial-spacing">
            <motion.h1 
              className="font-display font-black tracking-tight mb-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              Панель управления заказами
            </motion.h1>
            <motion.p 
              className="text-muted-foreground text-lg max-w-2xl mx-auto"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
            >
              Загрузка заказов...
            </motion.p>
            <motion.div
              className="flex justify-center mt-8"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6, duration: 0.4 }}
            >
              <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            </motion.div>
          </div>
        </div>
      </motion.div>
    );
  }
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  };

  const columnVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.5
      }
    }
  };

  return (
    <motion.div 
      className="purposeful-space"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="max-w-7xl mx-auto">
        <motion.div 
          className="mb-12 text-center editorial-spacing"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          {/* Header content if needed */}
        </motion.div>

        <div className="overflow-x-auto">
          <motion.div 
            className="flex gap-6 min-w-max justify-center"
            variants={containerVariants}
          >
            {columns.map((column, index) => (
              <motion.div 
                key={column.id} 
                className="w-60 flex-shrink-0"
                variants={columnVariants}
                whileHover={{ y: -2 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              >
                <KanbanColumn 
                  column={column} 
                  orders={orders[column.id]} 
                  onMoveOrder={moveOrder} 
                  onDragOver={handleDragOver} 
                  onDrop={handleDrop} 
                  onUpdateColumnTitle={updateColumnTitle} 
                  draggedOrder={draggedOrder} 
                  onDragStart={handleDragStart} 
                  onDragEnd={handleDragEnd}
                  columnIndex={index}
                />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};
export default KanbanBoard;