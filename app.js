import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
    getDatabase,
    ref,
    push,
    onValue,
    remove,
    update
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

var inputBox = document.getElementById("inputBox");
var addBtn = document.getElementById("addBtn");
var resetBtn = document.getElementById("resetBtn");
var todoForm = document.getElementById("todoForm");
var todoList = document.getElementById("todoList");
var emptyState = document.getElementById("emptyState");
var taskInfo = document.getElementById("taskInfo");

var editId = null;
var todos = [];

var firebaseConfig = {
    apiKey: "AIzaSyD96KQONkIZgpSXI41WpXGNoxUT0asmQxI",
    authDomain: "to-do-app-35ec2.firebaseapp.com",
    projectId: "to-do-app-35ec2",
    storageBucket: "to-do-app-35ec2.appspot.com",
    messagingSenderId: "672846175314",
    appId: "1:672846175314:web:30e76d383fe9f4fac7138b",
    databaseURL: "https://to-do-app-35ec2-default-rtdb.firebaseio.com"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const todosRef = ref(db, "todos");

onValue(todosRef, function (snapshot) {
    var data = snapshot.val() || {};
    var list = [];

    for (var key in data) {
        list.push({
            id: key,
            text: data[key].text,
            done: data[key].done
        });
    }

    todos = list;
    showTodos();
});

todoForm.addEventListener("submit", addTodo);
todoList.addEventListener("click", handleTodoClick);
resetBtn.addEventListener("click", clearTodos);

function addTodo(event) {
    event.preventDefault();

    var text = inputBox.value.replace(/^\s+|\s+$/g, "");

    if (text === "") {
        alert("Please enter a task");
        return;
    }

    if (editId === null) {
        push(todosRef, {
            text: text,
            done: false
        });
    }
    else {
        update(ref(db, "todos/" + editId), {
            text: text
        });

        editId = null;
        addBtn.innerHTML = "Add Task";
    }

    inputBox.value = "";
}

function handleTodoClick(event) {
    var button = event.target;
    var item = button.parentNode;
    var id;

    if (button.tagName.toLowerCase() !== "button") {
        return;
    }

    if (button.className.indexOf("action-btn") > -1) {
        item = item.parentNode;
    }

    id = item.getAttribute("data-id");

    if (button.className.indexOf("check-btn") > -1) {
        toggleTodo(id);
    } else if (button.className.indexOf("edit-btn") > -1) {
        editTodo(id);
    } else if (button.className.indexOf("delete-btn") > -1) {
        deleteTodo(id);
    }
}

function showTodos() {
    var html = "";
    var completed = 0;

    for (var i = 0; i < todos.length; i++) {
        if (todos[i].done) completed++;

        html += '<li class="todo-item ' + (todos[i].done ? "done" : "") + '" data-id="' + todos[i].id + '">';
        html += '<button class="check-btn" type="button"></button>';
        html += '<p class="task-text">' + escapeHtml(todos[i].text) + "</p>";
        html += '<div class="actions">';
        html += '<button class="action-btn edit-btn" type="button">Edit</button>';
        html += '<button class="action-btn delete-btn" type="button">Delete</button>';
        html += "</div>";
        html += "</li>";
    }

    todoList.innerHTML = html;
    taskInfo.innerHTML = todos.length + " tasks | " + completed + " completed";
    emptyState.style.display = todos.length === 0 ? "block" : "none";
}

function toggleTodo(id) {
    for (var i = 0; i < todos.length; i++) {
        if (todos[i].id === id) {
            update(ref(db, "todos/" + id), {
                done: !todos[i].done
            });
            break;
        }
    }
}

function editTodo(id) {
    for (var i = 0; i < todos.length; i++) {
        if (todos[i].id === id) {
            inputBox.value = todos[i].text;
            editId = id;
            addBtn.innerHTML = "Update Task";
            break;
        }
    }
}

function deleteTodo(id) {
    remove(ref(db, "todos/" + id));

    if (editId === id) {
        editId = null;
        inputBox.value = "";
        addBtn.innerHTML = "Add Task";
    }
}

function clearTodos() {
    remove(todosRef);

    editId = null;
    inputBox.value = "";
    addBtn.innerHTML = "Add Task";
}

function escapeHtml(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}