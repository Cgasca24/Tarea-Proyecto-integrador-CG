const validUser = "admin";
const validPassword = "1234";

let currentUser = null;
let tasks = [];
let nextTaskId = 1;
let selectedTaskId = null;

const loginForm = document.getElementById("login-form");
const loginSection = document.getElementById("login-section");
const appSection = document.getElementById("app-section");
const usernameDisplay = document.getElementById("username-display");

const taskForm = document.getElementById("task-form");
const tasksTableBody = document.getElementById("tasks-tbody");
const filtroEstatus = document.getElementById("filtro-estatus");
const botonActualizarTarea = document.getElementById("btn-actualizar-tarea");

function showError(message) {
  alert(message);
}

function showMessage(message) {
  alert(message);
}

function updateTaskIdField() {
  const codigoInput = document.getElementById("codigo");
  if (codigoInput) {
    codigoInput.value = nextTaskId;
  }
}

loginForm.addEventListener("submit", function (e) {
  e.preventDefault();
  const user = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();

  if (user === validUser && password === validPassword) {
    currentUser = user;
    usernameDisplay.value = currentUser;
    loginSection.style.display = "none";
    appSection.style.display = "block";
    updateTaskIdField();
  } else {
    showError("Error de autenticación: credenciales incorrectas.");
  }
});

function validateTask(data) {
  if (!data.titulo || !data.descripcion || !data.fechaInicio || !data.cliente || !data.proyectoId) {
    showError("Todos los campos obligatorios deben llenarse.");
    return false;
  }
  const date = new Date(data.fechaInicio);
  if (isNaN(date.getTime())) {
    showError("La fecha de inicio no es válida.");
    return false;
  }
  return true;
}

function callbackClearForm() {
  taskForm.reset();
  updateTaskIdField();
}

function clearTaskForm() {
  callbackClearForm();
}

function renderTasks() {
  tasksTableBody.innerHTML = "";

  let estatusSeleccionado = "Todos";
  if (filtroEstatus) {
    estatusSeleccionado = filtroEstatus.value;
  }

  tasks.forEach(function (task) {
    if (estatusSeleccionado !== "Todos" && task.estatus !== estatusSeleccionado) {
      return;
    }

    const tr = document.createElement("tr");
    tr.dataset.taskId = task.id;

    tr.innerHTML =
      "<td>" + task.id + "</td>" +
      "<td>" + task.titulo + "</td>" +
      "<td>" + task.descripcion + "</td>" +
      "<td>" + task.fechaInicio + "</td>" +
      "<td>" + task.cliente + "</td>" +
      "<td>" + task.proyectoId + "</td>" +
      "<td>" + (task.comentarios || "") + "</td>" +
      "<td>" + task.estatus + "</td>";

    tr.addEventListener("dblclick", onTaskRowDoubleClick);

    tasksTableBody.appendChild(tr);
  });
}

taskForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const data = {
    id: nextTaskId,
    titulo: document.getElementById("titulo").value.trim(),
    descripcion: document.getElementById("descripcion").value.trim(),
    fechaInicio: document.getElementById("fecha-inicio").value,
    cliente: document.getElementById("cliente").value.trim(),
    proyectoId: document.getElementById("proyecto-id").value.trim(),
    comentarios: document.getElementById("comentarios").value.trim(),
    estatus: "Por hacer"
  };

  if (!validateTask(data)) {
    return;
  }

  tasks.push(data);
  nextTaskId += 1;
  renderTasks();
  clearTaskForm();
});

function fillEditSection(task) {
  document.getElementById("edit-id").value = task.id;
  document.getElementById("edit-titulo").value = task.titulo;
  document.getElementById("edit-descripcion").value = task.descripcion;
  document.getElementById("edit-fecha-inicio").value = task.fechaInicio;
  document.getElementById("edit-cliente").value = task.cliente;
  document.getElementById("edit-proyecto-id").value = task.proyectoId;
  document.getElementById("edit-estatus").value = task.estatus;
  document.getElementById("edit-comentarios-actuales").value = task.comentarios || "";
  document.getElementById("edit-nuevo-comentario").value = "";
}

function onTaskRowDoubleClick(event) {
  const tr = event.currentTarget;
  const id = parseInt(tr.dataset.taskId, 10);
  const task = tasks.find(function (t) { return t.id === id; });
  if (!task) {
    return;
  }
  selectedTaskId = id;
  fillEditSection(task);
}

if (filtroEstatus) {
  filtroEstatus.addEventListener("change", function () {
    try {
      renderTasks();
    } catch (error) {
      showError("Error al aplicar el filtro: " + error.message);
    }
  });
}

function actualizarTareaSeleccionada() {
  try {
    if (selectedTaskId === null) {
      showError("Primero debes seleccionar una tarea de la tabla (doble clic).");
      return;
    }

    const task = tasks.find(function (t) { return t.id === selectedTaskId; });
    if (!task) {
      showError("No se encontró la tarea seleccionada.");
      return;
    }

    const nuevoEstatus = document.getElementById("edit-estatus").value;
    const nuevoComentarioTexto = document.getElementById("edit-nuevo-comentario").value.trim();

    if (!nuevoEstatus) {
      throw new Error("Debes seleccionar un estatus válido.");
    }

    task.estatus = nuevoEstatus;

    if (nuevoComentarioTexto !== "") {
      const ahora = new Date();
      const fechaTexto = ahora.toLocaleString("es-MX");
      const comentarioConFecha = "[" + fechaTexto + "] " + nuevoComentarioTexto;

      if (task.comentarios && task.comentarios.trim() !== "") {
        task.comentarios = task.comentarios + "\n" + comentarioConFecha;
      } else {
        task.comentarios = comentarioConFecha;
      }
    }

    renderTasks();
    fillEditSection(task);
    showMessage("La tarea se actualizó correctamente.");

  } catch (error) {
    showError("Ocurrió un error al actualizar la tarea: " + error.message);
  }
}

if (botonActualizarTarea) {
  botonActualizarTarea.addEventListener("click", actualizarTareaSeleccionada);
}
