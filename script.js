let users = JSON.parse(localStorage.getItem("users")) || [];
let currentUser = JSON.parse(localStorage.getItem("currentUser"));

// Helper: find index by email
function getUserIndex(email) {
  return users.findIndex(user => user.email === email);
}

// Sign Up
const signupForm = document.getElementById("signupForm");
if (signupForm) {
  signupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("signupName").value;
    const email = document.getElementById("signupEmail").value;
    const password = document.getElementById("signupPassword").value;

    if (users.some(user => user.email === email)) {
      alert("User already exists!");
      return;
    }

    users.push({ name, email, password, friends: [], myPosts: [] });
    localStorage.setItem("users", JSON.stringify(users));
    alert("Account created. Please log in.");
    window.location.href = "index.html";
  });
}

// Log In
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    const user = users.find(user => user.email === email && user.password === password);
    if (user) {
      localStorage.setItem("currentUser", JSON.stringify(user));
      window.location.href = "jhome.html";
    } else {
      alert("Invalid credentials!");
    }
  });
}

// Home Page Load
if (window.location.pathname.includes("jhome.html")) {
  if (!currentUser) {
    window.location.href = "index.html";
  } else {
    document.getElementById("welcome").textContent = `Welcome, ${currentUser.name}!`;
    showSuggestions();
    showFriends();
    showNewsFeed();
  }
}

// Show Suggested Friends
function showSuggestions() {
  const suggestionsList = document.getElementById("suggestionsList");
  suggestionsList.innerHTML = "";
  users.forEach(user => {
    if (user.email !== currentUser.email && !(currentUser.friends || []).includes(user.email)) {
      const li = document.createElement("li");
      li.textContent = user.name + " ";
      const btn = document.createElement("button");
      btn.textContent = "Add Friend";
      btn.onclick = () => addFriend(user.email);
      li.appendChild(btn);
      suggestionsList.appendChild(li);
    }
  });
}

// Show Friend List
function showFriends() {
  const friendList = document.getElementById("friendList");
  friendList.innerHTML = "";
  (currentUser.friends || []).forEach(friendEmail => {
    const friend = users.find(u => u.email === friendEmail);
    if (friend) {
      const li = document.createElement("li");
      li.textContent = friend.name + " ";
      const btn = document.createElement("button");
      btn.textContent = "Unfriend";
      btn.onclick = () => unFriend(friend.email);
      li.appendChild(btn);
      friendList.appendChild(li);
    }
  });
}

// Add Friend
function addFriend(friendEmail) {
  let idx = getUserIndex(currentUser.email);
  if (!currentUser.friends.includes(friendEmail)) {
    currentUser.friends.push(friendEmail);
    users[idx] = currentUser;
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
  }
  showSuggestions();
  showFriends();
  showNewsFeed();
}

// Unfriend
function unFriend(friendEmail) {
  let idx = getUserIndex(currentUser.email);
  currentUser.friends = currentUser.friends.filter(f => f !== friendEmail);
  users[idx] = currentUser;
  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("currentUser", JSON.stringify(currentUser));
  showSuggestions();
  showFriends();
  showNewsFeed();
}

// Create Post
function createPost() {
  let inputPost = document.getElementById("post-input");
  if (!inputPost.value.trim()) {
    alert("Please write something before posting.");
    return;
  }

  let post = {
    content: inputPost.value,
    owner: { name: currentUser.name, email: currentUser.email },
    time: Date.now()
  };

  currentUser.myPosts.push(post);
  users[getUserIndex(currentUser.email)] = currentUser;
  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("currentUser", JSON.stringify(currentUser));

  inputPost.value = "";
  showNewsFeed();
}

// Show News Feed (only you + friends)
function showNewsFeed() {
  let allPosts = [];
  if (Array.isArray(currentUser.myPosts)) {
    allPosts.push(...currentUser.myPosts);
  }
  (currentUser.friends || []).forEach(friendEmail => {
    let friend = users.find(u => u.email === friendEmail);
    if (friend && Array.isArray(friend.myPosts)) {
      allPosts.push(...friend.myPosts);
    }
  });
  allPosts.sort((a, b) => b.time - a.time);

  let feed = document.getElementById("newsfeed-container");
  feed.innerHTML = "";
  allPosts.forEach(post => {
    feed.innerHTML += `
    <div class="post-box">
      <div class="post-header">
        <div class="profile-img"></div>
        <div class="user-info">
          <h4>${post.owner.name}</h4>
          <span>${new Date(post.time).toLocaleString()}</span>
        </div>
      </div>
      <div class="post-content">${post.content}</div>
      <div class="post-actions">
        <button>Like</button>
        <button>Comment</button>
        <button>Share</button>
      </div>
    </div>
    `;
  });
}

// Logout
function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
}
