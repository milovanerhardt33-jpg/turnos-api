const socket = io();

const tbody = document.getElementById("servicesBody");
const emptyMessage = document.getElementById("emptyMessage");
const form = document.getElementById("createServiceForm");

function renderRow(service) {
  const tr = document.createElement("tr");
  tr.dataset.id = service._id;
  tr.innerHTML = `
    <td>${service.name}</td>
    <td>${service.description}</td>
    <td>${service.duration} min</td>
    <td>$${service.price}</td>
    <td>${service.category}</td>
    <td>${service.available ? "Sí" : "No"}</td>
    <td><button class="delete-btn" data-id="${service._id}">Eliminar</button></td>
  `;
  return tr;
}

function renderServices(services) {
  tbody.innerHTML = "";
  services.forEach((service) => tbody.appendChild(renderRow(service)));
  emptyMessage.style.display = services.length === 0 ? "block" : "none";
}

socket.on("services", renderServices);

tbody.addEventListener("click", async (event) => {
  if (!event.target.classList.contains("delete-btn")) return;
  const id = event.target.dataset.id;
  await fetch(`/api/services/${id}`, { method: "DELETE" });
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(form);

  const body = {
    name: formData.get("name"),
    description: formData.get("description"),
    duration: Number(formData.get("duration")),
    price: Number(formData.get("price")),
    category: formData.get("category"),
  };

  const response = await fetch("/api/services", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (response.ok) {
    form.reset();
  } else {
    const data = await response.json();
    alert(data.message || "No se pudo crear el servicio");
  }
});
