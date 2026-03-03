require("dotenv").config();

const express = require("express");
const pick = require("lodash/pick");
const { nanoid } = require("nanoid");

const router = express.Router();

const knex = require("knex")({
  client: "pg",
  connection: {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ssl: true,
  },
});

// обновление таймера

let newTime = {};
let timeInterval = 500;

async function updateTime() {
  newTime.currentTime = new Date();
  newTime.interval = timeInterval;
  await knex("timers") // Выбираем таблицу 'users'
    .where("isActive", true) // Указываем условие (например, где isActive равно true)
    .update({
      // Указываем, какие поля и новые значения
      progress: knex.raw("progress + 500"),
    })
    .catch((error) => {
      console.error(error);
    });
  // timers.forEach((elem) => {
  //   if (elem.isActive === "true") {
  //     elem.progress = elem.progress + newTime.interval;
  //   }
  // });
}

// Start the interval when the application starts
const intervalId = setInterval(updateTime, timeInterval); // Run every 0.5 seconds

// Graceful shutdown: clear the interval when the server closes
process.on("SIGINT", () => {
  console.log("Clearing interval and shutting down...");
  clearInterval(intervalId);
  process.exit();
});

// let timers = await knex.select().table("timers");

// Начальный массив таймеров
// const timers = [
//   {
//     username: 'admin',
//     start: Date.now(),
//     description: "Timer 1",
//     progress: 5000,
//     isActive: "true",
//     id: nanoid(),
//   },
//   {
//     username: 'admin',
//     start: Date.now() - 5000,
//     end: Date.now() - 3000,
//     duration: 2000,
//     description: "Timer 0",
//     isActive: "false",
//     id: nanoid(),
//   },
//   {
//     username: 'noadmin',
//     start: Date.now(),
//     description: "Timer 1",
//     progress: 5000,
//     isActive: "true",
//     id: nanoid(),
//   },
// ];

// обновление таймера

// let newTime = {};
// let timeInterval = 500;

// function updateTime() {
//   newTime.currentTime = new Date();
//   newTime.interval = timeInterval;
//   knex("timers")
//     .select()
//     .where({ username }).forEach((elem) => {
//       if (elem.isActive === "true") {
//         elem.progress = elem.progress + newTime.interval;
//       }
//     });
// }

// Start the interval when the application starts

// const intervalId = setInterval(updateTime, timeInterval); // Run every 0.5 seconds

// Graceful shutdown: clear the interval when the server closes
// process.on("SIGINT", () => {
//   console.log("Clearing interval and shutting down...");
//   clearInterval(intervalId);
//   process.exit();
// });

// !!! Добавить фильтрацию по имени пользователя!!!
// Обработка запросов таймеров: активны, не активные, все
router.get("/", async (req, res) => {
  try {
    const result = await knex.select().table("timers").where(req.query);
    // const result = timers.filter((obj) => Object.keys(req.query).every((key) => obj[key] === req.query[key]));
    res.json(result);
  } catch (err) {
    res.status(400).send(err.message);
  }
});

// возвращаем таймер с определенным id
router.get("/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const timer = await knex
      .select()
      .table("timers")
      .where({ id })
      .then((data) => data[0]);
    if (timer) {
      res.jeson(timer);
    } else {
      res.status(404).send(`Unknown timer with id: ${id}`);
    }
  } catch (err) {
    res.status(400).send(err.message);
  }
});

// Создание новых таймеров
router.post("/", async (req, res) => {
  try {
    const id = nanoid();
    const timerName = pick(req.body, "description");
    const initialTime = Date.now();
    let newTimer = {
      start: initialTime,
      description: timerName.description,
      progress: 1000,
      isActive: "true",
      id: id,
    };
    await knex("timers").insert({
      id: newTimer.id,
      // username: userInfo.username,
      isActive: newTimer.isActive,
      description: newTimer.description,
      start: newTimer.start,
      progress: newTimer.progress,
    });
    res.header("Location", `${req.protocol};//${req.hostname}/api/timers/${id}`).status(201).send(timerName);
  } catch (err) {
    res.status(400).send(err.message);
  }
});

//Остановка таймера
router.post(`/:id/stop`, async (req, res) => {
  const id = req.params.id;
  try {
    const timer = await knex
      .select()
      .table("timers")
      .where({ id })
      .then((data) => data[0]);
    if (timer) {
      // res.jeson(timer)
      const stopTime = Date.now();
      let newData = {
        end: stopTime,
        duration: stopTime - timer.start,
        isActive: "false",
      };
      await knex("timers").where({ id }).update({
        isActive: newData.isActive,
        end: newData.end,
        duration: newData.duration,
      });
    } else {
      res.status(404).send(`Unknown timer with id: ${id}`);
    }
    // const o = timers.find((o) => o.id === id);
    // if (!o) {
    //   res.status(404).send(`Unknown timer with id: ${id}`);
    // } else {
    //   Object.assign(o, newData);
    //   res.header("Location", `${req.protocol};//${req.hostname}/api/timers/${id}`).status(201).send(JSON.stringify(id));
    // }
  } catch (err) {
    res.status(400).send(err.message);
  }
});

module.exports = router;
