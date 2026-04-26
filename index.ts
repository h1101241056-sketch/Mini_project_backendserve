import { db } from "./db";
import fs from "fs";

function render(view: string) {
  const layout = fs.readFileSync("./views/layout/main.html", "utf8");
  return layout.replace("{{content}}", view);
}

Bun.serve({
  port: 3000,

  async fetch(req) {
    const url = new URL(req.url);
    const path = url.pathname;

    // ================= DASHBOARD =================
    if (path === "/") {
      const [mhs]: any = await db.query(
        "SELECT COUNT(*) as total FROM mahasiswa"
      );
      const [jur]: any = await db.query(
        "SELECT COUNT(*) as total FROM jurusan"
      );

      let view = fs.readFileSync(
        "./views/dashboard/index.html",
        "utf8"
      );

      view = view
        .replace("{{total_mahasiswa}}", mhs[0].total)
        .replace("{{total_jurusan}}", jur[0].total);

      return new Response(render(view), {
        headers: { "Content-Type": "text/html" },
      });
    }

    // ================= LIST MAHASISWA =================
    if (path === "/mahasiswa") {
      const [rows]: any = await db.query(`
        SELECT m.*, j.nama_jurusan 
        FROM mahasiswa m
        JOIN jurusan j ON m.jurusan_id = j.id
      `);

      let table = "";
      rows.forEach((m: any) => {
        table += `
        <tr>
          <td class="p-2">${m.id}</td>
          <td class="p-2">${m.nama}</td>
          <td class="p-2">${m.nama_jurusan}</td>
          <td class="p-2">${m.angkatan}</td>
          <td class="p-2">
            <a href="/mahasiswa/edit/${m.id}" class="text-blue-500">Edit</a>
            <a href="/mahasiswa/delete/${m.id}" class="text-red-500 ml-2">Delete</a>
          </td>
        </tr>`;
      });

      let view = fs.readFileSync(
        "./views/mahasiswa/index.html",
        "utf8"
      );

      view = view.replace("{{rows}}", table);

      return new Response(render(view), {
        headers: { "Content-Type": "text/html" },
      });
    }

    // ================= FORM CREATE MAHASISWA =================
    if (path === "/mahasiswa/create") {
      const [jurusan]: any = await db.query("SELECT * FROM jurusan");

      let options = "";
      jurusan.forEach((j: any) => {
        options += `<option value="${j.id}">${j.nama_jurusan}</option>`;
      });

      let view = fs.readFileSync(
        "./views/mahasiswa/create.html",
        "utf8"
      );

      view = view.replace("{{jurusan_options}}", options);

      return new Response(render(view), {
        headers: { "Content-Type": "text/html" },
      });
    }

    // ================= SIMPAN MAHASISWA =================
    if (path === "/mahasiswa/store" && req.method === "POST") {
      const body = await req.formData();

      await db.query(
        "INSERT INTO mahasiswa (nama,jurusan_id,angkatan) VALUES (?,?,?)",
        [
          body.get("nama"),
          body.get("jurusan_id"),
          body.get("angkatan"),
        ]
      );

      return Response.redirect("/mahasiswa");
    }

    // ================= DELETE MAHASISWA =================
    if (path.startsWith("/mahasiswa/delete/")) {
      const id = path.split("/")[3];

      await db.query("DELETE FROM mahasiswa WHERE id=?", [id]);

      return Response.redirect("/mahasiswa");
    }

    // ================= LIST JURUSAN =================
    if (path === "/jurusan") {
      const [rows]: any = await db.query("SELECT * FROM jurusan");

      let table = "";
      rows.forEach((j: any) => {
        table += `
        <tr>
          <td class="p-2">${j.id}</td>
          <td class="p-2">${j.nama_jurusan}</td>
          <td class="p-2">
            <a href="/jurusan/delete/${j.id}" class="text-red-500">Delete</a>
          </td>
        </tr>`;
      });

      let view = fs.readFileSync(
        "./views/jurusan/index.html",
        "utf8"
      );

      view = view.replace("{{rows}}", table);

      return new Response(render(view), {
        headers: { "Content-Type": "text/html" },
      });
    }

    // ================= FORM CREATE JURUSAN =================
    if (path === "/jurusan/create") {
      let view = fs.readFileSync(
        "./views/jurusan/create.html",
        "utf8"
      );

      return new Response(render(view), {
        headers: { "Content-Type": "text/html" },
      });
    }

    // ================= SIMPAN JURUSAN =================
    if (path === "/jurusan/store" && req.method === "POST") {
      const body = await req.formData();

      await db.query(
        "INSERT INTO jurusan (nama_jurusan) VALUES (?)",
        [body.get("nama_jurusan")]
      );

      return Response.redirect("/jurusan");
    }

    // ================= DELETE JURUSAN =================
    if (path.startsWith("/jurusan/delete/")) {
      const id = path.split("/")[3];

      await db.query("DELETE FROM jurusan WHERE id=?", [id]);

      return Response.redirect("/jurusan");
    }

    return new Response("Not Found", { status: 404 });
  },
});