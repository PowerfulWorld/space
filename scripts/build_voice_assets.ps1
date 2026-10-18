# ============================================================================
# NEON OVERDRIVE 2088 // STUDIO-GRADE VOICE GENERATOR
# Generates pristine WAV audio assets with phonetically accurate English and Russian speech
# ============================================================================

Add-Type -AssemblyName System.Speech

$outDir = Join-Path $PSScriptRoot "..\public\assets\audio"
if (-not (Test-Path $outDir)) {
    New-Item -ItemType Directory -Path $outDir -Force | Out-Null
}

function Generate-Speech {
    param(
        [string]$Filename,
        [string]$SpokenText,
        [string]$VoiceName,
        [int]$Rate = 0,
        [int]$Volume = 100
    )

    $targetPath = Join-Path $outDir $Filename
    $synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
    
    try {
        $synth.SelectVoice($VoiceName)
    } catch {
        Write-Warning "Could not select voice '$VoiceName', using default voice."
    }

    $synth.Rate = $Rate
    $synth.Volume = $Volume
    $synth.SetOutputToWaveFile($targetPath)
    $synth.Speak($SpokenText)
    $synth.Dispose()

    if (Test-Path $targetPath) {
        $len = (Get-Item $targetPath).Length
        Write-Host "Generated: $Filename ($len bytes)"
    } else {
        Write-Error "Failed to generate $Filename"
    }
}

$zira = "Microsoft Zira Desktop"
$irina = "Microsoft Irina Desktop"

Write-Host "=== 1. Generating Cyber Announcer Combat Callouts (English) ==="
Generate-Speech "announcer_surge.wav" "OVERDRIVE SURGE!" $zira 1 100
Generate-Speech "announcer_vortex.wav" "APEX VORTEX!" $zira 1 100
Generate-Speech "announcer_breach.wav" "QUANTUM BREACH!" $zira 1 100
Generate-Speech "announcer_supernova.wav" "SUPERNOVA FURY!" $zira 1 100
Generate-Speech "announcer_singularity.wav" "SINGULARITY OVERLORD!" $zira 1 100
Generate-Speech "announcer_godengine.wav" "HYPERDRIVE GOD ENGINE!" $zira 1 100
Generate-Speech "announcer_phantom.wav" "PHANTOM SHIELD!" $zira 1 100
Generate-Speech "announcer_kinetic_zero.wav" "KINETIC ZERO!" $zira 1 100
Generate-Speech "announcer_pristine.wav" "PRISTINE MATRIX!" $zira 1 100
Generate-Speech "announcer_transcendent.wav" "TRANSCENDENT ASCENT!" $zira 1 100
Generate-Speech "announcer_eradication.wav" "MASS ERADICATION!" $zira 1 100
Generate-Speech "announcer_max_surge.wav" "MAXIMUM SURGE RELEASED!" $zira 1 100
Generate-Speech "announcer_chrono_freeze.wav" "CHRONO FREEZE!" $zira 1 100
Generate-Speech "announcer_victory.wav" "SECTOR PURGED! VICTORY!" $zira 1 100
Generate-Speech "announcer_game_over.wav" "CRITICAL HULL FAILURE! SYSTEM OFFLINE!" $zira 0 100

Write-Host "=== 2. Generating Boss Announcer Warnings (English with Phonetic Accuracy) ==="
Generate-Speech "boss_behemoth.wav" "WARNING! GIGA buh-HEE-moth DETECTED! PREPARE TO DIE!" $zira 0 100
Generate-Speech "boss_colossus.wav" "WARNING! SOLAR COLOSSUS! FIGHT!" $zira 0 100
Generate-Speech "boss_harbinger.wav" "THREAT LEVEL EXTINCTION! OBLIVION Har-bin-jer!" $zira 0 100
Generate-Speech "boss_scylla.wav" "APPROACHING buh-HEE-moth! HIVE QUEEN Sill-uh!" $zira 0 100
Generate-Speech "boss_gorgon.wav" "WARNING! VOID GORGON! PREPARE TO DIE!" $zira 0 100
Generate-Speech "boss_overmind.wav" "CRITICAL THREAT! APEX OVERMIND DETECTED!" $zira 0 100
Generate-Speech "boss_ouroboros.wav" "WARNING! COSMIC Or-o-bor-os! TIME IS COLLAPSING!" $zira 0 100
Generate-Speech "boss_chronos_deus.wav" "WARNING! Chronos Day-us! TEMPORAL ENTITY DETECTED!" $zira 0 100
Generate-Speech "boss_generic.wav" "WARNING! APEX HOSTILE DETECTED! PREPARE FOR BATTLE!" $zira 0 100

Write-Host "=== 3. Generating A.R.I.A. Guided Tour Voice Lines (English Phonetically Tuned) ==="
Generate-Speech "aria_tour_en_1.wav" "Welcome to NEON OVERDRIVE twenty eighty-eight. I am Aria, your neural combat assistant. Allow me to guide you through your tactical command bridge." $zira 0 100
Generate-Speech "aria_tour_en_2.wav" "Choose your combat sor-tee destination. The galaxy features five distinct sectors with bespoke enemy swarms, hazards, and boss buh-HEE-moths." $zira 0 100
Generate-Speech "aria_tour_en_3.wav" "Select your combat starfighter in one click right here: high-agility Vortex, armored Titan, stealth Phantom, or chrono-manipulating Valkyrie!" $zira 0 100
Generate-Speech "aria_tour_en_4.wav" "Inspect your active shah-see specifications: sub-light engine speed, reinforced hull H-P, critical strike multiplier, and signature starting weapon." $zira 0 100
Generate-Speech "aria_tour_en_5.wav" "All systems calibrated and verified. Hit ENGAGE SORTIE to launch instantly into combat flight on the sector arena. Good hunting, Pilot!" $zira 0 100
Generate-Speech "aria_tour_en_6.wav" "Access the full starfighter bay and the Quantum Neural Lab for permanent account-wide R-P-G stat enhancements funded by Plasma Credits." $zira 0 100
Generate-Speech "aria_tour_en_7.wav" "Track twenty-two tiered combat merits, defeat elite void overlords, and claim generous plasma credit rewards to fuel your fleet upgrades." $zira 0 100
Generate-Speech "aria_tour_en_8.wav" "Interactive flight course to master tactical thrusters, phase dashing, kinetic rams, radar tracking, and the ultimate Overdrive protocol." $zira 0 100
Generate-Speech "aria_tour_en_9.wav" "Configure graphics quality, C-R-T scanlines, neon bloom glow, audio synthesizer volumes, weapon synergy guide, and the Cyber Shop." $zira 0 100

Write-Host "=== 4. Generating A.R.I.A. In-Game Combat Callouts ==="
Generate-Speech "aria_chrono_freeze_en.wav" "Chrono shift active! Time frozen!" $zira 0 100
Generate-Speech "aria_chrono_freeze_ru.wav" "Хроно-сдвиг активен! Время заморожено!" $irina 0 100
Generate-Speech "aria_shield_depleted.wav" "Warning! Deflector shield depleted! Evade!" $zira 0 100
Generate-Speech "aria_overdrive_ready.wav" "Overdrive protocol ready for deployment!" $zira 0 100

Write-Host "=== 5. Generating A.R.I.A. Guided Tour Voice Lines (Russian) ==="
Generate-Speech "aria_tour_ru_1.wav" "Добро пожаловать в NEON OVERDRIVE 2088. Я — Ария, ваш квантовый бортовой ассистент. Проведём краткий инструктаж по командному центру." $irina 0 100
Generate-Speech "aria_tour_ru_2.wav" "Здесь выбирается сектор галактики для вылета. Доступно пять уникальных секторов: от Неонового Нексуса до Био-Бездны Сциллы с боссами." $irina 0 100
Generate-Speech "aria_tour_ru_3.wav" "Переключайте боевой корпус в один клик прямо здесь: манёвренный Вортекс, бронированный Титан, скрытный Фантом или хроно-Валькирия!" $irina 0 100
Generate-Speech "aria_tour_ru_4.wav" "Здесь отображаются реальные параметры выбранного звездолёта: скорость полёта, прочность корпуса, шанс крита и стартовое оружие." $irina 0 100
Generate-Speech "aria_tour_ru_5.wav" "Все системы проверены и готовы к бою. Нажмите В БОЙ для мгновенного запуска на арену сектора. Удачной охоты, пилот!" $irina 0 100
Generate-Speech "aria_tour_ru_6.wav" "Здесь доступен весь ангар звездолётов и квантовая лаборатория для постоянных улучшений параметров флота за кредиты плазмы." $irina 0 100
Generate-Speech "aria_tour_ru_7.wav" "Отслеживайте двадцать две боевые директивы, побеждайте боссов-повелителей Бездны и забирайте награды плазмы для прокачки." $irina 0 100
Generate-Speech "aria_tour_ru_8.wav" "Обучающий полигон для отработки маневров, фазового рывка, тарана, радара и боевого протокола Овердрайв." $irina 0 100
Generate-Speech "aria_tour_ru_9.wav" "Настройка графики, CRT-сканлиний, неонового свечения, громкости звука, синергий оружия и магазина кастомизации." $irina 0 100

Write-Host "=== All Audio Assets Successfully Generated! ==="
