import pool from './config/db';

const checkDb = async () => {
  try {
    const articles = await pool.query('SELECT id, titulo, estado FROM articulos');
    console.log('ARTICULOS EN BD:', articles.rows);
    
    const users = await pool.query('SELECT id, nombre, email, rol_contenido FROM usuarios');
    console.log('USUARIOS EN BD:', users.rows);
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

checkDb();
