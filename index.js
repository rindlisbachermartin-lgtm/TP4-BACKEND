require('dotenv').config();
const express = require("express");
const cors = require("cors");

const app = express();

// Middlewares
app.use(cors()); // Permite peticiones desde otros orígenes (ej. tu app React)
app.use(express.json()); // Permite a Express parsear el body de las peticiones POST/PUT en formato JSON

// Datos en memoria (hardcodeados)
const categorias = [
  { id: 1, nombre: "comida" },
  { id: 2, nombre: "transporte" },
  { id: 3, nombre: "ocio" },
  { id: 4, nombre: "salud" },
  { id: 5, nombre: "otro" }
];

let gastos = [
  {
    id: 1,
    descripcion: "Supermercado",
    monto: 15000,
    categoriaId: 1,
  },
  {
    id: 2,
    descripcion: "Internet",
    monto: 4500,
    categoriaId: 5,
  },
  {
    id: 3,
    descripcion: "Cine",
    monto: 3000,
    categoriaId: 3,
  },
];

// Función helper para formatear un gasto (agregar el nombre de la categoría)
const formatearGasto = (gasto) => {
  const cat = categorias.find(c => c.id === gasto.categoriaId);
  // Devolvemos el gasto con el campo 'categoria' como string, como espera el frontend
  // Ocultamos categoriaId para que la interfaz se mantenga igual
  const { categoriaId, ...gastoSinCategoriaId } = gasto;
  return {
    ...gastoSinCategoriaId,
    categoria: cat ? cat.nombre : "otro"
  };
};

// Ruta de prueba
app.get("/", (request, response) => {
  response.send("<h1>API de Control de Gastos</h1>");
});

app.get("/info", (request, response) => {
  response.json({
    cantidad: gastos.length,
    fecha: new Date().toISOString()
  });
});

app.get("/api/categorias", (request, response) => {
  response.json(categorias.map(c => c.nombre));
});

app.get("/api/gastos/resumen", (request, response) => {
  const total = gastos.reduce((sum, g) => sum + g.monto, 0);
  const mayorGasto = gastos.length > 0 ? Math.max(...gastos.map(g => g.monto)) : 0;
  response.json({ total, mayorGasto });
});

app.get("/api/gastos", (request, response) => {
  const categoriaQuery = request.query.categoria;
  let gastosParaDevolver = gastos;

  if (categoriaQuery) {
    const catObj = categorias.find(c => c.nombre === categoriaQuery);
    if (catObj) {
      gastosParaDevolver = gastos.filter((g) => g.categoriaId === catObj.id);
    } else {
      gastosParaDevolver = []; // Si la categoría no existe, devolvemos vacío
    }
  }

  response.json(gastosParaDevolver.map(formatearGasto));
});

app.get("/api/gastos/:id", (request, response) => {
  const id = Number(request.params.id);
  const gasto = gastos.find((g) => g.id === id);

  if (gasto) {
    response.json(formatearGasto(gasto));
  } else {
    response.status(404).json({ error: "Gasto no encontrado" });
  }
});

app.delete("/api/gastos/:id", (request, response) => {
  const id = Number(request.params.id);
  const gastoIndex = gastos.findIndex((g) => g.id === id);

  if (gastoIndex !== -1) {
    gastos.splice(gastoIndex, 1);
    response.status(204).end(); // 204 significa "No Content", operación exitosa
  } else {
    response.status(404).json({ error: "Gasto no encontrado" });
  }
});

const generarId = () => {
  const maxId = gastos.length > 0 ? Math.max(...gastos.map((g) => g.id)) : 0;
  return maxId + 1;
};

app.post("/api/gastos", (request, response) => {
  const body = request.body;

  if (!body.descripcion || body.monto === undefined) {
    return response.status(400).json({
      error: "La descripción y el monto son obligatorios",
    });
  }

  const montoNum = Number(body.monto);
  if (isNaN(montoNum) || montoNum <= 0) {
    return response.status(400).json({
      error: "El monto debe ser un número mayor a 0",
    });
  }

  let categoriaId = 5; // "otro" por defecto
  if (body.categoria) {
    const cat = categorias.find(c => c.nombre === body.categoria);
    if (cat) {
      categoriaId = cat.id;
    }
  }

  const fechaFinal = body.fecha ? body.fecha : new Date().toISOString();

  const nuevoGasto = {
    id: generarId(),
    descripcion: body.descripcion,
    monto: montoNum,
    categoriaId: categoriaId,
    fecha: fechaFinal
  };

  gastos = gastos.concat(nuevoGasto);

  response.status(201).json(formatearGasto(nuevoGasto));
});

app.put("/api/gastos/:id", (request, response) => {
  const id = Number(request.params.id);
  const body = request.body;

  const gastoIndex = gastos.findIndex((g) => g.id === id);

  if (gastoIndex !== -1) {
    let categoriaId = gastos[gastoIndex].categoriaId;
    if (body.categoria) {
      const cat = categorias.find(c => c.nombre === body.categoria);
      if (cat) {
        categoriaId = cat.id;
      } else {
        categoriaId = 5; // "otro"
      }
    }

    const gastoActualizado = {
      ...gastos[gastoIndex],
      descripcion: body.descripcion || gastos[gastoIndex].descripcion,
      monto: body.monto ? Number(body.monto) : gastos[gastoIndex].monto,
      categoriaId: categoriaId,
    };

    gastos[gastoIndex] = gastoActualizado;
    response.json(formatearGasto(gastoActualizado));
  } else {
    response.status(404).json({ error: "Gasto no encontrado" });
  }
});

// Middleware de manejo de errores (siempre al final de las rutas)
const errorHandler = (error, request, response, next) => {
  console.error(error.message);
  response.status(500).json({ error: 'Error interno del servidor' });
};
app.use(errorHandler);

// Puerto donde correrá el servidor
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
