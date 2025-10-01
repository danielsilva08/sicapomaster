import * as SQLite from 'expo-sqlite';

class DatabaseService {
  constructor() {
    this.db = null;
    this.readyPromise = this.init();
  }

  async init() {
    try {
      this.db = await SQLite.openDatabaseAsync('sicapo_master.db');
      
      // Enable foreign key constraints
      await this.db.execAsync('PRAGMA foreign_keys = ON;');
      
      await this.createTables();
      await this.createIndexes();
      console.log('✅ Database initialized successfully');
    } catch (error) {
      console.error('❌ Database initialization error:', error);
      throw error;
    }
  }

  async ensureInitialized() {
    await this.readyPromise;
    return this.db;
  }

  async createTables() {
    try {
      // Create customers table
      await this.db.execAsync(`
        CREATE TABLE IF NOT EXISTS customers (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nome_fantasia TEXT NOT NULL,
          razao_social TEXT NOT NULL,
          email TEXT NOT NULL UNIQUE,
          cnpj TEXT NOT NULL UNIQUE,
          inscricao_estadual TEXT,
          rua TEXT NOT NULL,
            numero TEXT NOT NULL,
          bairro TEXT NOT NULL,
          cidade TEXT NOT NULL,
          estado TEXT NOT NULL,
          cep TEXT NOT NULL,
          telefone TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
      `);
        // Adiciona coluna numero se não existir (para bancos antigos)
        try {
          await this.db.execAsync(`ALTER TABLE customers ADD COLUMN numero TEXT NOT NULL DEFAULT ''`);
        } catch (e) {
          // Se já existe, ignora o erro
        }
        // Adiciona coluna telefone se não existir (para bancos antigos)
        try {
          await this.db.execAsync(`ALTER TABLE customers ADD COLUMN telefone TEXT NOT NULL DEFAULT ''`);
        } catch (e) {
          // Se já existe, ignora o erro
        }

      // Create products table
      await this.db.execAsync(`
        CREATE TABLE IF NOT EXISTS products (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          descricao TEXT NOT NULL,
          formato TEXT NOT NULL,
          preco_unitario DECIMAL(10,2) NOT NULL,
          estoque INTEGER DEFAULT 0,
          ativo BOOLEAN DEFAULT 1,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // Create orders table
      await this.db.execAsync(`
        CREATE TABLE IF NOT EXISTS orders (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          customer_id INTEGER NOT NULL,
          total DECIMAL(10,2) DEFAULT 0.00,
          status TEXT DEFAULT 'pendente',
          observacoes TEXT,
          data_pedido DATETIME DEFAULT CURRENT_TIMESTAMP,
          data_entrega DATE,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (customer_id) REFERENCES customers (id)
        );
      `);

      // Create order_items table
      await this.db.execAsync(`
        CREATE TABLE IF NOT EXISTS order_items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          order_id INTEGER NOT NULL,
          product_id INTEGER NOT NULL,
          quantidade INTEGER NOT NULL,
          preco_unitario DECIMAL(10,2) NOT NULL,
          subtotal DECIMAL(10,2) NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
          FOREIGN KEY (product_id) REFERENCES products (id)
        );
      `);

      // Create triggers to update timestamps
      await this.db.execAsync(`
        CREATE TRIGGER IF NOT EXISTS customers_updated_at
        AFTER UPDATE ON customers
        BEGIN
          UPDATE customers SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
        END;
      `);

      await this.db.execAsync(`
        CREATE TRIGGER IF NOT EXISTS products_updated_at
        AFTER UPDATE ON products
        BEGIN
          UPDATE products SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
        END;
      `);

      await this.db.execAsync(`
        CREATE TRIGGER IF NOT EXISTS orders_updated_at
        AFTER UPDATE ON orders
        BEGIN
          UPDATE orders SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
        END;
      `);

      console.log('✅ All database tables created successfully');
    } catch (error) {
      console.error('❌ Error creating tables:', error);
      throw error;
    }
  }

  async createIndexes() {
    try {
      // Create indexes for performance
      await this.db.execAsync(`
        CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders (customer_id);
      `);
      
      await this.db.execAsync(`
        CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items (order_id);
      `);
      
      await this.db.execAsync(`
        CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON order_items (product_id);
      `);
      
      await this.db.execAsync(`
        CREATE INDEX IF NOT EXISTS idx_products_descricao ON products (descricao);
      `);
      
      await this.db.execAsync(`
        CREATE INDEX IF NOT EXISTS idx_products_formato ON products (formato);
      `);
      
      await this.db.execAsync(`
        CREATE INDEX IF NOT EXISTS idx_customers_email ON customers (email);
      `);
      
      await this.db.execAsync(`
        CREATE INDEX IF NOT EXISTS idx_customers_cnpj ON customers (cnpj);
      `);

      console.log('✅ Database indexes created successfully');
    } catch (error) {
      console.error('❌ Error creating indexes:', error);
      throw error;
    }
  }

  // CUSTOMERS CRUD OPERATIONS
  async createCustomer(customer) {
    try {
      await this.ensureInitialized();
      const result = await this.db.runAsync(`
        INSERT INTO customers (nome_fantasia, razao_social, email, cnpj, inscricao_estadual, rua, bairro, cidade, estado, cep, telefone)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        customer.nomeFantasia,
        customer.razaoSocial,
        customer.email,
        customer.cnpj,
        customer.inscricaoEstadual,
        customer.rua,
        customer.bairro,
        customer.cidade,
        customer.estado,
        customer.cep,
        customer.telefone
      ]);
      return result.insertId;
    } catch (error) {
      console.error('❌ Error creating customer:', error);
      throw error;
    }
  }

  async getCustomers() {
    try {
      await this.ensureInitialized();
      const customers = await this.db.getAllAsync('SELECT * FROM customers ORDER BY nome_fantasia ASC');
      return customers;
    } catch (error) {
      console.error('❌ Error getting customers:', error);
      throw error;
    }
  }

  async getCustomerById(id) {
    try {
      await this.ensureInitialized();
      const customer = await this.db.getFirstAsync('SELECT * FROM customers WHERE id = ?', [id]);
      return customer;
    } catch (error) {
      console.error('❌ Error getting customer by ID:', error);
      throw error;
    }
  }

  async updateCustomer(id, customer) {
    try {
      await this.ensureInitialized();
      const result = await this.db.runAsync(`
        UPDATE customers 
        SET nome_fantasia = ?, razao_social = ?, email = ?, cnpj = ?, inscricao_estadual = ?, 
            rua = ?, numero = ?, bairro = ?, cidade = ?, estado = ?, cep = ?, telefone = ?
        WHERE id = ?
      `, [
        customer.nomeFantasia,
        customer.razaoSocial,
        customer.email,
        customer.cnpj,
        customer.inscricaoEstadual,
        customer.rua,
        customer.numero,
        customer.bairro,
        customer.cidade,
        customer.estado,
        customer.cep,
        customer.telefone,
        id
      ]);
      return result.changes > 0;
    } catch (error) {
      console.error('❌ Error updating customer:', error);
      throw error;
    }
  }

  async deleteCustomer(id) {
    try {
      await this.ensureInitialized();
      const result = await this.db.runAsync('DELETE FROM customers WHERE id = ?', [id]);
      return result.changes > 0;
    } catch (error) {
      console.error('❌ Error deleting customer:', error);
      throw error;
    }
  }

  // PRODUCTS CRUD OPERATIONS
  async createProduct(product) {
    try {
      await this.ensureInitialized();
      const result = await this.db.runAsync(`
        INSERT INTO products (descricao, formato, preco_unitario, estoque, ativo)
        VALUES (?, ?, ?, ?, ?)
      `, [
        product.descricao,
        product.formato,
        product.precoUnitario,
        product.estoque || 0,
        product.ativo !== false ? 1 : 0
      ]);
      return result.insertId;
    } catch (error) {
      console.error('❌ Error creating product:', error);
      throw error;
    }
  }

  async getProducts() {
    try {
      await this.ensureInitialized();
      const products = await this.db.getAllAsync('SELECT * FROM products WHERE ativo = 1 ORDER BY descricao ASC');
      return products;
    } catch (error) {
      console.error('❌ Error getting products:', error);
      throw error;
    }
  }

  async getProductById(id) {
    try {
      await this.ensureInitialized();
      const product = await this.db.getFirstAsync('SELECT * FROM products WHERE id = ?', [id]);
      return product;
    } catch (error) {
      console.error('❌ Error getting product by ID:', error);
      throw error;
    }
  }

  async updateProduct(id, product) {
    try {
      await this.ensureInitialized();
      const result = await this.db.runAsync(`
        UPDATE products 
        SET descricao = ?, formato = ?, preco_unitario = ?, estoque = ?, ativo = ?
        WHERE id = ?
      `, [
        product.descricao,
        product.formato,
        product.precoUnitario,
        product.estoque || 0,
        product.ativo !== false ? 1 : 0,
        id
      ]);
      return result.changes > 0;
    } catch (error) {
      console.error('❌ Error updating product:', error);
      throw error;
    }
  }

  async deleteProduct(id) {
    try {
      await this.ensureInitialized();
      const result = await this.db.runAsync('UPDATE products SET ativo = 0 WHERE id = ?', [id]);
      return result.changes > 0;
    } catch (error) {
      console.error('❌ Error deleting product:', error);
      throw error;
    }
  }

  // ORDERS CRUD OPERATIONS
  async createOrder(order) {
    try {
      await this.ensureInitialized();
      const result = await this.db.runAsync(`
        INSERT INTO orders (customer_id, total, status, observacoes, data_entrega)
        VALUES (?, ?, ?, ?, ?)
      `, [
        order.customerId,
        order.total || 0.00,
        order.status || 'pendente',
        order.observacoes || '',
        order.dataEntrega || null
      ]);
      return result.insertId;
    } catch (error) {
      console.error('❌ Error creating order:', error);
      throw error;
    }
  }

  async getOrders() {
    try {
      await this.ensureInitialized();
      const orders = await this.db.getAllAsync(`
        SELECT o.*, c.nome_fantasia as customer_name
        FROM orders o
        JOIN customers c ON o.customer_id = c.id
        ORDER BY o.created_at DESC
      `);
      return orders;
    } catch (error) {
      console.error('❌ Error getting orders:', error);
      throw error;
    }
  }

  async getOrderById(id) {
    try {
      await this.ensureInitialized();
      const order = await this.db.getFirstAsync(`
        SELECT o.*, c.nome_fantasia as customer_name, c.email as customer_email
        FROM orders o
        JOIN customers c ON o.customer_id = c.id
        WHERE o.id = ?
      `, [id]);
      return order;
    } catch (error) {
      console.error('❌ Error getting order by ID:', error);
      throw error;
    }
  }

  async updateOrder(id, order) {
    try {
      await this.ensureInitialized();
      const result = await this.db.runAsync(`
        UPDATE orders 
        SET customer_id = ?, total = ?, status = ?, observacoes = ?, data_entrega = ?
        WHERE id = ?
      `, [
        order.customerId,
        order.total,
        order.status,
        order.observacoes,
        order.dataEntrega,
        id
      ]);
      return result.changes > 0;
    } catch (error) {
      console.error('❌ Error updating order:', error);
      throw error;
    }
  }

  async deleteOrder(id) {
    try {
      await this.ensureInitialized();
      const result = await this.db.runAsync('DELETE FROM orders WHERE id = ?', [id]);
      return result.changes > 0;
    } catch (error) {
      console.error('❌ Error deleting order:', error);
      throw error;
    }
  }

  // ORDER ITEMS CRUD OPERATIONS
  async addOrderItem(orderItem) {
    try {
      await this.ensureInitialized();
      
      // Use transaction for order item creation and total update
      return await this.db.transactionAsync(async (transaction) => {
        const result = await transaction.runAsync(`
          INSERT INTO order_items (order_id, product_id, quantidade, preco_unitario, subtotal)
          VALUES (?, ?, ?, ?, ?)
        `, [
          orderItem.orderId,
          orderItem.productId,
          orderItem.quantidade,
          orderItem.precoUnitario,
          orderItem.subtotal
        ]);
        
        // Update order total within transaction
        const totalResult = await transaction.getFirstAsync(`
          SELECT SUM(subtotal) as total FROM order_items WHERE order_id = ?
        `, [orderItem.orderId]);
        
        const total = totalResult?.total || 0.00;
        await transaction.runAsync('UPDATE orders SET total = ? WHERE id = ?', [total, orderItem.orderId]);
        
        return result.insertId;
      });
    } catch (error) {
      console.error('❌ Error adding order item:', error);
      throw error;
    }
  }

  async getOrderItems(orderId) {
    try {
      await this.ensureInitialized();
      const items = await this.db.getAllAsync(`
        SELECT oi.*, p.descricao as product_name, p.formato as product_format
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?
        ORDER BY oi.created_at ASC
      `, [orderId]);
      return items;
    } catch (error) {
      console.error('❌ Error getting order items:', error);
      throw error;
    }
  }

  async updateOrderItem(id, orderItem) {
    try {
      await this.ensureInitialized();
      
      return await this.db.transactionAsync(async (transaction) => {
        const result = await transaction.runAsync(`
          UPDATE order_items 
          SET quantidade = ?, preco_unitario = ?, subtotal = ?
          WHERE id = ?
        `, [
          orderItem.quantidade,
          orderItem.precoUnitario,
          orderItem.subtotal,
          id
        ]);

        if (result.changes > 0) {
          // Update order total within transaction
          const item = await transaction.getFirstAsync('SELECT order_id FROM order_items WHERE id = ?', [id]);
          if (item) {
            const totalResult = await transaction.getFirstAsync(`
              SELECT SUM(subtotal) as total FROM order_items WHERE order_id = ?
            `, [item.order_id]);
            
            const total = totalResult?.total || 0.00;
            await transaction.runAsync('UPDATE orders SET total = ? WHERE id = ?', [total, item.order_id]);
          }
        }

        return result.changes > 0;
      });
    } catch (error) {
      console.error('❌ Error updating order item:', error);
      throw error;
    }
  }

  async deleteOrderItem(id) {
    try {
      await this.ensureInitialized();
      
      return await this.db.transactionAsync(async (transaction) => {
        const item = await transaction.getFirstAsync('SELECT order_id FROM order_items WHERE id = ?', [id]);
        const result = await transaction.runAsync('DELETE FROM order_items WHERE id = ?', [id]);
        
        if (result.changes > 0 && item) {
          // Update order total within transaction
          const totalResult = await transaction.getFirstAsync(`
            SELECT SUM(subtotal) as total FROM order_items WHERE order_id = ?
          `, [item.order_id]);
          
          const total = totalResult?.total || 0.00;
          await transaction.runAsync('UPDATE orders SET total = ? WHERE id = ?', [total, item.order_id]);
        }
        
        return result.changes > 0;
      });
    } catch (error) {
      console.error('❌ Error deleting order item:', error);
      throw error;
    }
  }

  async updateOrderTotal(orderId) {
    try {
      await this.ensureInitialized();
      const result = await this.db.getFirstAsync(`
        SELECT SUM(subtotal) as total FROM order_items WHERE order_id = ?
      `, [orderId]);
      
      const total = result?.total || 0.00;
      await this.db.runAsync('UPDATE orders SET total = ? WHERE id = ?', [total, orderId]);
      
      return total;
    } catch (error) {
      console.error('❌ Error updating order total:', error);
      throw error;
    }
  }

  // UTILITY METHODS
  async getCustomerOrders(customerId) {
    try {
      await this.ensureInitialized();
      const orders = await this.db.getAllAsync(`
        SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC
      `, [customerId]);
      return orders;
    } catch (error) {
      console.error('❌ Error getting customer orders:', error);
      throw error;
    }
  }

  async searchCustomers(searchTerm) {
    try {
      await this.ensureInitialized();
      const customers = await this.db.getAllAsync(`
        SELECT * FROM customers 
        WHERE nome_fantasia LIKE ? OR razao_social LIKE ? OR email LIKE ?
        ORDER BY nome_fantasia ASC
      `, [`%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`]);
      return customers;
    } catch (error) {
      console.error('❌ Error searching customers:', error);
      throw error;
    }
  }

  async searchProducts(searchTerm) {
    try {
      await this.ensureInitialized();
      const products = await this.db.getAllAsync(`
        SELECT * FROM products 
        WHERE ativo = 1 AND (descricao LIKE ? OR formato LIKE ?)
        ORDER BY descricao ASC
      `, [`%${searchTerm}%`, `%${searchTerm}%`]);
      return products;
    } catch (error) {
      console.error('❌ Error searching products:', error);
      throw error;
    }
  }

  async getOrdersWithDetails() {
    try {
      await this.ensureInitialized();
      const orders = await this.db.getAllAsync(`
        SELECT 
          o.*,
          c.nome_fantasia as customer_name,
          c.email as customer_email
        FROM orders o 
        LEFT JOIN customers c ON o.customer_id = c.id
        ORDER BY o.created_at DESC
      `);
      
      return orders;
    } catch (error) {
      console.error('❌ Error getting orders with details:', error);
      throw error;
    }
  }

  async getOrderDetails(orderId) {
    try {
      await this.ensureInitialized();
      const items = await this.db.getAllAsync(`
        SELECT 
          oi.*,
          p.descricao as product_descricao,
          p.formato as product_formato
        FROM order_items oi
        LEFT JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?
        ORDER BY oi.created_at ASC
      `, [orderId]);
      
      return items;
    } catch (error) {
      console.error('❌ Error getting order details:', error);
      throw error;
    }
  }

  async createOrderWithItems(orderData, items) {
    try {
      await this.ensureInitialized();
      
      return await this.db.transactionAsync(async (transaction) => {
        // Create the order first
        const orderResult = await transaction.runAsync(`
          INSERT INTO orders (customer_id, observacoes, status, total, created_at, updated_at)
          VALUES (?, ?, ?, ?, datetime('now'), datetime('now'))
        `, [
          orderData.customer_id,
          orderData.observacoes || '',
          orderData.status || 'pendente',
          0.00  // Initial total, will be calculated
        ]);

        const orderId = orderResult.insertId;
        let totalOrder = 0;

        // Add all order items
        for (const item of items) {
          const quantidade = Number(item.quantidade) || 0;
          const precoUnitario = Number(item.preco_unitario) || 0;
          
          if (!item.product_id || quantidade <= 0 || precoUnitario <= 0) {
            throw new Error('Item inválido no pedido: produto, quantidade e preço devem ser válidos');
          }

          const subtotal = quantidade * precoUnitario;
          totalOrder += subtotal;

          await transaction.runAsync(`
            INSERT INTO order_items (order_id, product_id, quantidade, preco_unitario, subtotal, created_at)
            VALUES (?, ?, ?, ?, ?, datetime('now'))
          `, [
            orderId,
            item.product_id,
            quantidade,
            precoUnitario,
            subtotal
          ]);
        }

        // Update the order total
        await transaction.runAsync('UPDATE orders SET total = ? WHERE id = ?', [totalOrder, orderId]);

        return orderId;
      });
    } catch (error) {
      console.error('❌ Error creating order with items:', error);
      throw error;
    }
  }
}

// Create and export singleton instance
const databaseService = new DatabaseService();
export default databaseService;