const form = document.getElementById("dataForm");
const response = document.getElementById("response");

form.onsubmit = async e => {
  e.preventDefault();
  const line = form.line.value;
  const res = await fetch("/data", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ line })
  });
  const data = await res.json();
  response.textContent = data.message;
  form.reset();
};