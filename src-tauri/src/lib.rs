mod commands;

use commands::filesystem;

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            filesystem::read_file,
            filesystem::write_file,
            filesystem::list_directory,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
