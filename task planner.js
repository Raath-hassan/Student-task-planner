document.addEventListener("DOMContentLoaded", function () {
    const usernameInput = document.getElementById("usernameInput");
    const passwordInput = document.getElementById("passwordInput");
    const loginBtn = document.getElementById("loginBtn");
    const registerBtn = document.getElementById("registerBtn");
    const welcomeMessage = document.getElementById("welcomeMessage");
    const nameMessage = document.getElementById("nameMessage");
    const currentStudentName = document.getElementById("currentStudentName");
    const taskTitle = document.getElementById("taskTitle");
    const subject = document.getElementById("subject");
    const taskStatus = document.getElementById("taskStatus");
    const addTaskBtn = document.getElementById("addTaskBtn");
    const cancelEditBtn = document.getElementById("cancelEditBtn");
    const taskList = document.getElementById("taskList");
    const emptyMessage = document.getElementById("emptyMessage");
    const taskMessage = document.getElementById("taskMessage");
    const paragraphCount = document.getElementById("paragraphCount");
    const readingModeBtn = document.getElementById("readingModeBtn");
    const loginSection = document.getElementById("loginSection");
    const mainSection = document.getElementById("mainSection");
 let users = [];
try {
    const savedUsers = JSON.parse(localStorage.getItem("studyUsers"));
    if (Array.isArray(savedUsers)) {
        users = savedUsers.filter(function (user) {
    return (user && typeof user.username === "string" && typeof user.password === "string" && Array.isArray(user.tasks));
        });
    }
}
catch (error) {
    users = [];
    localStorage.removeItem("studyUsers");
}
    let currentUser = null;
    let tasks = [];
    let currentFilter = "all";
    let editingTaskId = null;
    function saveUsers() {
        localStorage.setItem(
            "studyUsers",
            JSON.stringify(users)
        );
    }
    registerBtn.addEventListener("click",function(){
            const username = usernameInput.value.trim();
            const password = passwordInput.value;
            if ( username === "" || password === "" ) {
                nameMessage.textContent = "Please enter username and password.";
                nameMessage.className =  "message error";
                return;
            }
     const existingUser = users.find(function (user){
         return (user.username.toLowerCase() === username.toLowerCase());
     });
        if (existingUser) {
                nameMessage.textContent = "Username already exists. Please login.";
                nameMessage.className = "message error";
                return;
            }
            const newUser = {
                username: username,
                password: password,
                tasks: []
            };
            users.push(newUser);
            saveUsers();
            nameMessage.textContent = "Account created successfully. Now login.";
            nameMessage.className = "message success";
            usernameInput.value = "";
            passwordInput.value = "";
        }
    );
    loginBtn.addEventListener("click",function(){
            const username = usernameInput.value.trim();
            const password = passwordInput.value;
            if (username === "" || password === "") {
                nameMessage.textContent = "Please enter username and password.";
                nameMessage.className = "message error";
                return;
            }
            const user = users.find(function (user) {
    return (user.username.toLowerCase() === username.toLowerCase() && user.password === password);
                });
            if (!user) {
                nameMessage.textContent = "Invalid username or password.";
                nameMessage.className = "message error";
                return;
            }
            currentUser = user;
            loginSection.style.display = "none";
             mainSection.style.display = "block";
            tasks = currentUser.tasks;
            welcomeMessage.textContent = `Welcome, ${currentUser.username}`;
            nameMessage.textContent = `Login successful. Welcome ${currentUser.username}!`;
            nameMessage.className = "message success";
            currentStudentName.textContent = `Current Student: ${currentUser.username}`;
            usernameInput.value = "";
            passwordInput.value = "";
            currentFilter = "all";
            document.querySelectorAll(".filter-btn").forEach(function (button) {
                    button.classList.remove("active");
                });
            const allButton = document.querySelector('[data-filter="all"]');
            if (allButton) {
                allButton.classList.add("active");
            }
            renderTasks();
        }
    );
    addTaskBtn.addEventListener("click",function(){
            if (!currentUser) {
                taskMessage.textContent = "Please login first.";
                taskMessage.className = "message error";
                return;
            }
            const title = taskTitle.value.trim();
            const subjectName = subject.value.trim();
            const status = taskStatus.value;
            if (title === "" || subjectName === "") {
                taskMessage.textContent = "Please enter both task title and subject.";
                taskMessage.className = "message error";
                return;
            }
            if (editingTaskId !== null) {
                const task = tasks.find(function(task){
                        return (task.id === editingTaskId);
                    });
                if (!task) {
                    return;
                }
                task.title = title;
                task.subject = subjectName;
                task.status = status;
                taskMessage.textContent = "Task updated successfully.";
                taskMessage.className = "message success";
                editingTaskId = null;
                addTaskBtn.textContent = "Add Task";
                cancelEditBtn.classList.add("hidden");
            }
            else {
                const newTask = {
                    id: Date.now(),
                    title: title,
                    subject: subjectName,
                    status: status
                };
                tasks.push(newTask);
                taskMessage.textContent = "Task added successfully.";
                taskMessage.className = "message success";
            }
            saveTasks();
            clearTaskForm();
            renderTasks();
        }
    );
    function saveTasks() {
        if (!currentUser) {
            return;
        }
        currentUser.tasks = tasks;
        saveUsers();
    }
    function clearTaskForm(){
        taskTitle.value = "";
         subject.value = "";
        taskStatus.value = "Pending";
    }
    function renderTasks(){
        taskList.innerHTML = "";
        if (!currentUser) {
            currentStudentName.textContent = "No Student Selected";
              emptyMessage.style.display = "block";
            emptyMessage.textContent = "Please login to see your tasks.";
             loginSection.style.display = "block";
             mainSection.style.display = "none";
            return;
        }
        currentStudentName.textContent = `Current Student: ${currentUser.username}`;
        let filteredTasks;
        if (currentFilter === "all") {
            filteredTasks =
                tasks;
        }
        else if (currentFilter === "pending"){
            filteredTasks = tasks.filter(function(task){
                    return (task.status === "Pending");
                });
        }
        else {
            filteredTasks =
                tasks.filter(function (task) {
                    return (task.status === "Completed");
                });
        }
        if (filteredTasks.length === 0) {
            emptyMessage.style.display = "block";
            if (currentFilter === "all"){
                emptyMessage.textContent = "No study tasks available.";
            }
            else {
                emptyMessage.textContent = "No tasks found for this filter.";
            }
            return;
        }
        emptyMessage.style.display = "none";
        filteredTasks.forEach(function(task){
            const li = document.createElement("li");
            li.className = "task-item";
            if (task.status === "Completed"){
                li.classList.add("completed-task");
            }
            li.innerHTML = `<div class="task-info">
                    <h3> ${task.title} </h3>
                    <p> Subject: ${task.subject} </p>
                    <span class="status ${ task.status === "Completed" ? "completed" : "pending"}">
                        ${task.status}
                    </span>
                </div>
                <div class="task-actions">
                    <button class="complete-btn" data-id="${task.id}" data-action="toggle">
                     ${
                         task.status === "Completed"
                                ? "Mark Pending"
                                : "Complete"
                        }
                    </button>
                    <button class="edit-btn" data-id="${task.id}" data-action="edit">
                        Edit
                    </button>
                    <button class="delete-btn" data-id="${task.id}" data-action="delete">
                     Delete
                    </button>
                </div>
            `;
            taskList.appendChild(li);
        });
    }
    taskList.addEventListener("click",function(event){
            const button = event.target.closest("button");
            if (!button) {
                return;
            }
            const taskId = Number(button.dataset.id);
            const action = button.dataset.action;
            if (action === "delete") {
                deleteTask(taskId);
            }
            else if (action === "edit") {
                editTask(taskId);
            }
            else if (action === "toggle") {
                toggleTaskStatus(taskId);
            }
        }
    );
    function deleteTask(taskId) {
        if (!currentUser) {
            return;
        }
        tasks = tasks.filter(function (task) {
                return task.id !== taskId;
            });
        saveTasks();
        renderTasks();
        taskMessage.textContent = "Task deleted successfully.";
        taskMessage.className = "message success";
    }
    function editTask(taskId) {
        if (!currentUser) {
            return;
        }
        const task = tasks.find(function(task){
                return task.id === taskId;
            });
        if (!task) {
            return;
        }
        taskTitle.value = task.title;
        subject.value = task.subject;
        taskStatus.value = task.status;
        editingTaskId = taskId;
        addTaskBtn.textContent = "Save Changes";
        cancelEditBtn.classList.remove("hidden");
        taskTitle.focus();
    }
    cancelEditBtn.addEventListener("click",function(){
            editingTaskId = null;
            clearTaskForm();
            addTaskBtn.textContent = "Add Task";
            cancelEditBtn.classList.add("hidden");
            taskMessage.textContent = "Editing cancelled.";
            taskMessage.className = "message";
        }
    );
    function toggleTaskStatus(taskId) {
        if (!currentUser) {
            return;
        }
        const task = tasks.find(function (task) {
                return task.id === taskId;
            });
        if (!task) {
            return;
        }
        if (task.status === "Pending") {
            task.status = "Completed";
        }
        else {
            task.status = "Pending";
        }
        saveTasks();
        renderTasks();
    }
    const filterButtons = document.querySelectorAll(".filter-btn");
    filterButtons.forEach(function(button){
            button.addEventListener("click",function(){
                    if (!currentUser) {
                        taskMessage.textContent = "Please login first.";
                        taskMessage.className = "message error";
                        return;
                    }
                    filterButtons.forEach(function(btn){
                            btn.classList.remove("active");
                        }
                    );
                    button.classList.add("active");
                    currentFilter = button.dataset.filter;
                    renderTasks();
                }
            );
        }
    );
    const tabButtons = document.querySelectorAll(".tab-btn");
    const tabContents = document.querySelectorAll(".tab-content");
    tabButtons.forEach(function(button){
            button.addEventListener("click",function(){
                    const targetTab = button.dataset.tab;
                    tabButtons.forEach(function(btn){
                            btn.classList.remove("active");
                        }
                    );
                    tabContents.forEach(function(tab){
                            tab.classList.remove("active");
                        }
                    );
                    button.classList.add("active");
                    document.getElementById(targetTab).classList.add("active");
                }
            );
        }
    );
    function countParagraphs(){
        const paragraphs = document.querySelectorAll(".tab-content p");
        paragraphCount.textContent = paragraphs.length;
    }
    countParagraphs();
    let readingMode = false;
    readingModeBtn.addEventListener("click",function(){
            readingMode = !readingMode;
            if (readingMode) {
                document.body.classList.add("reading-mode");
                readingModeBtn.textContent = "Disable Reading Mode";
            }
            else {
                document.body.classList.remove("reading-mode");
                readingModeBtn.textContent ="Enable Reading Mode";
            }
        }
    );
currentStudentName.textContent = "No Student Selected";
emptyMessage.style.display = "block";
emptyMessage.textContent = "Please login to see your tasks.";
loginSection.style.display = "block";
mainSection.style.display = "none";
});