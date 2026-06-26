const apiUrl = `${API_HOST.replace(/\/$/, '')}`;
const statusMessage = document.querySelector('#statusMessage');
const executorSection = document.querySelector('#executor');
const executorUsername = document.querySelector('#executorUsername');
const usernameInput = document.querySelector('#usernameInput');
const scriptInput = document.querySelector('#scriptInput');
const checkButton = document.querySelector('#checkButton');
const executeButton = document.querySelector('#executeButton');
const clearButton = document.querySelector('#clearButton');
const executorMessage = document.querySelector('#executorMessage');
let currentUsername = '';

function setStatus(text, isError = false) {
  statusMessage.textContent = text;
  statusMessage.style.color = isError ? '#ff8aa3' : '#b8d7ff';
}

function setExecutorStatus(text, isError = false) {
  executorMessage.textContent = text;
  executorMessage.style.color = isError ? '#ff8aa3' : '#b8d7ff';
}

async function postJson(path, body) {
  const response = await fetch(`${apiUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return response.json();
}

async function getJson(path) {
  const response = await fetch(`${apiUrl}${path}`);
  return response.json();
}

async function checkWhitelist(username) {
  setStatus('Checking whitelist status...', false);
  try {
    const data = await getJson(`/check-user?username=${encodeURIComponent(username)}`);
    if (data.allowed) {
      currentUsername = username;
      executorUsername.value = username;
      executorSection.classList.remove('hidden');
      setStatus(`Allowed: ${username} is whitelisted. Executor unlocked.`, false);
    } else {
      executorSection.classList.add('hidden');
      setStatus(`${username} is not whitelisted yet. Request access below or contact an admin.`, true);
    }
  } catch (err) {
    executorSection.classList.add('hidden');
    setStatus('Unable to check whitelist status. Verify API host and network connectivity.', true);
  }
}

checkButton.addEventListener('click', async () => {
  const value = usernameInput.value.trim();
  if (!value) {
    setStatus('Please enter a Roblox username.', true);
    return;
  }
  await checkWhitelist(value);
});

executeButton.addEventListener('click', async () => {
  const script = scriptInput.value.trim();
  if (!currentUsername) {
    setExecutorStatus('Enter a whitelisted username first.', true);
    return;
  }
  if (!script) {
    setExecutorStatus('Script cannot be empty.', true);
    return;
  }

  setExecutorStatus('Queuing script...', false);

  try {
    const data = await postJson('/script-queue', {
      username: currentUsername,
      script,
    });

    if (data.success) {
      setExecutorStatus('Script queued successfully. The game will fetch it next time the player requests the queue.', false);
      scriptInput.value = '';
    } else {
      setExecutorStatus(data.error || 'Failed to queue script.', true);
    }
  } catch (err) {
    setExecutorStatus('Unable to submit script. Check API connectivity.', true);
  }
});

clearButton.addEventListener('click', () => {
  scriptInput.value = '';
  setExecutorStatus('Script editor cleared.', false);
});

window.addEventListener('DOMContentLoaded', () => {
  setStatus('Enter your Roblox username to verify whitelist access.');
});
