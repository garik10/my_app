document.getElementById("loginForm").onsubmit = async e => {
  e.preventDefault();
  const form = e.target;
  const res = await fetch("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: form.username.value,
      password: form.password.value
    })
  });
  const data = await res.json();
  if (data.success) location.href = "/hub.html";
  else document.getElementById("msg").textContent = data.message;
};