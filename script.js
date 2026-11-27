var rooms = [];
var students = [];

function saveData() {
  localStorage.setItem("rooms", JSON.stringify(rooms));
  localStorage.setItem("students", JSON.stringify(students));
}

function loadData() {
  var savedRooms = localStorage.getItem("rooms");
  var savedStudents = localStorage.getItem("students");
  if (savedRooms) {
    rooms = JSON.parse(savedRooms);
  }
  if (savedStudents) {
    students = JSON.parse(savedStudents);
  }
}

function countStudentsInRoom(roomNumber) {
  var count = 0;
  for (var i = 0; i < students.length; i++) {
    if (students[i].room == roomNumber) {
      count++;
    }
  }
  return count;
}

function getRoomExam(roomNumber) {
  for (var i = 0; i < students.length; i++) {
    if (students[i].room == roomNumber) {
      return students[i].exam;
    }
  }
  return "";
}

function getRoomDate(roomNumber) {
  for (var i = 0; i < students.length; i++) {
    if (students[i].room == roomNumber) {
      return students[i].date;
    }
  }
  return "";
}

function findFreeSeat(room) {
  for (var seat = 1; seat <= room.capacity; seat++) {
    var taken = false;
    for (var i = 0; i < students.length; i++) {
      if (students[i].room == room.number && students[i].seat == seat) {
        taken = true;
      }
    }
    if (taken == false) {
      return seat;
    }
  }
}

function setRoom() {
  var number = document.getElementById("roomNumber").value.trim();
  var capacity = Number(document.getElementById("capacity").value);

  if (number == "" || capacity <= 0) {
    alert("Please enter a room number and a capacity greater than 0.");
    return;
  }

  for (var i = 0; i < rooms.length; i++) {
    if (rooms[i].number == number) {
      if (capacity < countStudentsInRoom(number)) {
        alert("Capacity cannot be less than the students already seated.");
        return;
      }
      rooms[i].capacity = capacity;
      saveData();
      showPlan();
      return;
    }
  }

  rooms.push({ number: number, capacity: capacity });
  saveData();
  showPlan();
  document.getElementById("roomNumber").value = "";
  document.getElementById("capacity").value = "";
}

function addStudent() {
  var name = document.getElementById("studentName").value.trim();
  var regNo = document.getElementById("regNo").value.trim();
  var exam = document.getElementById("exam").value.trim();
  var date = document.getElementById("examDate").value;

  if (name == "" || regNo == "" || exam == "" || date == "") {
    alert("Please fill in all student details.");
    return;
  }

  for (var i = 0; i < students.length; i++) {
    if (students[i].regNo == regNo) {
      if (students[i].name.toLowerCase() != name.toLowerCase()) {
        alert("This registration number belongs to " + students[i].name + ".");
        return;
      }
      if (students[i].date == date) {
        alert("This student already has an exam on this date.");
        return;
      }
    }
  }

  if (rooms.length == 0) {
    alert("Please add a room first.");
    return;
  }

  var chosenRoom = null;
  for (var j = 0; j < rooms.length; j++) {
    var sameExam = getRoomExam(rooms[j].number).toLowerCase() == exam.toLowerCase();
    var sameDate = getRoomDate(rooms[j].number) == date;
    if (sameExam && sameDate && countStudentsInRoom(rooms[j].number) < rooms[j].capacity) {
      chosenRoom = rooms[j];
      break;
    }
  }

  if (chosenRoom == null) {
    for (var k = 0; k < rooms.length; k++) {
      if (countStudentsInRoom(rooms[k].number) == 0) {
        chosenRoom = rooms[k];
        break;
      }
    }
  }

  if (chosenRoom == null) {
    alert("No room available for this exam. Please add a new room.");
    return;
  }

  var seat = findFreeSeat(chosenRoom);
  students.push({ name: name, regNo: regNo, exam: exam, date: date, room: chosenRoom.number, seat: seat });
  saveData();
  showPlan();
  document.getElementById("studentName").value = "";
  document.getElementById("regNo").value = "";
  document.getElementById("exam").value = "";
  document.getElementById("examDate").value = "";
}

function deleteStudent(regNo, date) {
  for (var i = 0; i < students.length; i++) {
    if (students[i].regNo == regNo && students[i].date == date) {
      students.splice(i, 1);
      break;
    }
  }
  saveData();
  showPlan();
}

function deleteRoom(roomNumber) {
  if (countStudentsInRoom(roomNumber) > 0) {
    alert("Delete the students in this room first.");
    return;
  }
  for (var i = 0; i < rooms.length; i++) {
    if (rooms[i].number == roomNumber) {
      rooms.splice(i, 1);
      break;
    }
  }
  saveData();
  showPlan();
}

function showPlan() {
  var search = document.getElementById("search").value.toLowerCase();
  var totalSeats = 0;
  var html = "";

  for (var i = 0; i < rooms.length; i++) {
    var room = rooms[i];
    totalSeats = totalSeats + room.capacity;
    var rows = "";

    for (var j = 0; j < students.length; j++) {
      var s = students[j];
      var text = (s.name + " " + s.regNo + " " + s.exam + " " + s.date).toLowerCase();

      if (s.room == room.number && text.indexOf(search) != -1) {
        rows = rows + "<tr><td>" + s.name + "</td><td>" + s.regNo + "</td><td>" + s.exam +
               "</td><td>" + s.seat + "</td>" +
               "<td class='delete-col'><button onclick=\"deleteStudent('" + s.regNo + "','" + s.date + "')\">Delete</button></td></tr>";
      }
    }

    if (search != "" && rows == "") {
      continue;
    }

    var roomExam = getRoomExam(room.number);
    if (roomExam == "") {
      roomExam = "No exam yet";
    }

    var roomDate = getRoomDate(room.number);
    if (roomDate == "") {
      roomDate = "-";
    }

    html = html + "<h3>Exam: " + roomExam + " | Date: " + roomDate + " | Room: " + room.number + " (Seats used: " +
           countStudentsInRoom(room.number) + "/" + room.capacity + ") " +
           "<button class='delete-col' onclick=\"deleteRoom('" + room.number + "')\">Remove Room</button></h3>" +
           "<table><tr><th>Student</th><th>Reg No.</th><th>Exam</th><th>Seat</th><th class='delete-col'>Edit</th></tr>" +
           rows + "</table>";
  }

  if (html == "") {
    html = "<p>No seating plan to show yet.</p>";
  }

  document.getElementById("plan").innerHTML = html;
  document.getElementById("summary").innerHTML =
    "Total Students: " + students.length + " | Rooms: " + rooms.length +
    " | Available Seats: " + (totalSeats - students.length);
}

loadData();
showPlan();
