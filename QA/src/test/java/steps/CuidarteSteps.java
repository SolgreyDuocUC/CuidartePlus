package steps;

import io.cucumber.java.After;
import io.cucumber.java.es.*;
import org.junit.Assert;
import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class CuidarteSteps {

    private WebDriver driver;
    private WebDriverWait wait;
    private final String BASE_URL = "http://cuidarteplus.duckdns.org/";
    private static final long PAUSA_PASO_MS = 1500L;

    // Estado para pruebas de API / rendimiento (CP-08)
    private String jwtToken;
    private final List<Integer> statusCodes = new ArrayList<>();
    private final List<Long> responseTimesMs = new ArrayList<>();

    private void initDriverIfNeeded() {
        if (driver == null) {
            ChromeOptions options = new ChromeOptions();
            options.setAcceptInsecureCerts(true);
            options.addArguments(
                    "--ignore-certificate-errors",
                    "--allow-insecure-localhost",
                    "--disable-features=HttpsUpgrades,HttpsFirstBalancedModeAutoEnable,HttpsFirstModeV2ForEngagedSites,HttpsFirstModeV2ForTypicallySecureUsers"
            );

            Map<String, Object> prefs = new HashMap<>();
            prefs.put("https_only_mode_enabled", false);
            options.setExperimentalOption("prefs", prefs);

            driver = new ChromeDriver(options);
            driver.manage().window().maximize();
            wait = new WebDriverWait(driver, Duration.ofSeconds(10));
        }
    }

    private void pausaVisual(long milisegundos) {
        try {
            Thread.sleep(milisegundos);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    private void saltarAdvertenciaSitioSeguro() {
        // Si Chrome muestra pantalla de advertencia de sitio no seguro / HTTPS-First
        List<WebElement> btnDetalles = driver.findElements(By.id("details-button"));
        if (!btnDetalles.isEmpty() && btnDetalles.get(0).isDisplayed()) {
            btnDetalles.get(0).click();
            pausaVisual(600);
        }

        List<WebElement> btnContinuar = driver.findElements(By.cssSelector(
                "#proceed-link, #proceed-button, button[id*='proceed']"
        ));
        if (!btnContinuar.isEmpty() && btnContinuar.get(0).isDisplayed()) {
            btnContinuar.get(0).click();
            pausaVisual(800);
            return;
        }

        List<WebElement> btnTextoContinuar = driver.findElements(By.xpath(
                "//button[contains(.,'Ir al sitio') or contains(.,'Continuar al sitio') or contains(.,'Continue to site') or contains(.,'Continuar de todas formas')]"
        ));
        if (!btnTextoContinuar.isEmpty() && btnTextoContinuar.get(0).isDisplayed()) {
            btnTextoContinuar.get(0).click();
            pausaVisual(800);
        }
    }

    // ==================== PASOS UI (SELENIUM) ====================

    @Dado("que el usuario navega a la pantalla de login de CuidartePlus")
    public void navegarLogin() {
        initDriverIfNeeded();
        driver.get(BASE_URL);
        saltarAdvertenciaSitioSeguro();
        wait.until(ExpectedConditions.visibilityOfElementLocated(
                By.xpath("//*[contains(text(),'Iniciar Sesión')]")
        ));
        pausaVisual(PAUSA_PASO_MS);
    }

    @Cuando("ingresa el usuario {string} y la contraseña {string}")
    public void ingresarCredenciales(String usuario, String password) {
        WebElement inputUser = wait.until(ExpectedConditions.visibilityOfElementLocated(
                By.cssSelector("[data-testid='input-nombre-usuario'], #nombre_usuario")
        ));
        WebElement inputPass = driver.findElement(
                By.cssSelector("[data-testid='input-password'], #password")
        );

        inputUser.clear();
        inputUser.sendKeys(usuario);
        pausaVisual(700);
        inputPass.clear();
        inputPass.sendKeys(password);
        pausaVisual(PAUSA_PASO_MS);
    }

    @Y("presiona el botón de iniciar sesión")
    public void clickEntrar() {
        WebElement btnEntrar = driver.findElement(
                By.cssSelector("[data-testid='button-login'], button[type='submit']")
        );
        btnEntrar.click();
        pausaVisual(PAUSA_PASO_MS);
    }

    @Entonces("el sistema redirige al panel principal del usuario")
    public void verificarDashboard() {
        boolean redirigido = wait.until(ExpectedConditions.urlContains("/home"));
        Assert.assertTrue("El usuario no fue redirigido al panel principal (/home)", redirigido);
        pausaVisual(PAUSA_PASO_MS);
    }

    @Y("genera un token JWT válido en sesión sin mostrar errores")
    public void verificarJwtYSinErrores() {
        JavascriptExecutor js = (JavascriptExecutor) driver;
        String token = (String) js.executeScript("return window.localStorage.getItem('token');");
        Assert.assertNotNull("No se generó el token JWT en localStorage", token);
        Assert.assertFalse("El token JWT está vacío", token.trim().isEmpty());
        Assert.assertEquals("El token no tiene formato JWT válido (3 segmentos)", 3, token.split("\\.").length);

        boolean hayError = !driver.findElements(
                By.xpath("//*[contains(text(),'Credenciales inválidas')]")
        ).isEmpty();
        Assert.assertFalse("Se mostró un mensaje de error inesperado tras el login", hayError);
        pausaVisual(PAUSA_PASO_MS);
    }

    @Entonces("el sistema muestra la alerta {string}")
    public void verificarAlertaError(String mensajeEsperado) {
        WebElement alerta = wait.until(ExpectedConditions.visibilityOfElementLocated(
                By.xpath("//*[contains(text(),'" + mensajeEsperado + "')]")
        ));
        Assert.assertTrue("No se visualizó la alerta de error esperada", alerta.isDisplayed());
        pausaVisual(PAUSA_PASO_MS);
    }

    @Dado("que el administrador inicia sesión en CuidartePlus")
    public void loginAdmin() {
        navegarLogin();
        ingresarCredenciales("admin", "admin");
        clickEntrar();
        verificarDashboard();
    }

    @Cuando("accede al formulario de registro de pacientes")
    public void irAPacientes() {
        driver.get(BASE_URL + "pacientes");
        saltarAdvertenciaSitioSeguro();
        pausaVisual(PAUSA_PASO_MS);
    }

    @Y("registra un paciente con RUN inválido {string}")
    public void registrarRunInvalido(String run) {
        // Aquí completaremos los selectores exactos de la vista /pacientes
        // Ejemplo: driver.findElement(By.name("rut")).sendKeys(run);
        pausaVisual(PAUSA_PASO_MS);
    }

    @Entonces("el sistema debería rechazar el RUN por dígito verificador inválido")
    public void verificarRechazoRun() {
        boolean mensajeErrorVisible = driver.getPageSource().contains("RUN inválido");
        pausaVisual(PAUSA_PASO_MS);
        Assert.assertTrue("FALLO DE CALIDAD (INC-09): El sistema permitió un RUN con DV inválido", mensajeErrorVisible);
    }

    // ==================== PASOS API / RENDIMIENTO (CP-08) ====================

    @Dado("que el usuario {string} con contraseña {string} obtiene un token JWT en la API")
    public void obtenerTokenApi(String usuario, String password) throws Exception {
        HttpClient client = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();

        String loginPayload = String.format(
                "{\"nombre_usuario\":\"%s\",\"password\":\"%s\"}",
                usuario, password
        );

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(BASE_URL + "api/autenticacion/login"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(loginPayload))
                .build();

        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
        Assert.assertEquals("Error al autenticar en API de login", 200, response.statusCode());

        Matcher matcher = Pattern.compile("\"token\"\\s*:\\s*\"([^\"]+)\"").matcher(response.body());
        Assert.assertTrue("La respuesta de login no incluyó un token JWT", matcher.find());
        jwtToken = matcher.group(1);
    }

    @Cuando("ejecuta la operación POST {string} {int} veces bajo carga normal")
    public void ejecutarPostExamenes(String endpoint, int repeticiones) throws Exception {
        statusCodes.clear();
        responseTimesMs.clear();

        HttpClient client = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(15))
                .build();

        String examenPayload = """
                {
                  "tipo_examen_medico_id": 1,
                  "paciente_id": 1,
                  "diagnosis": "Reflujo gastroesofágico confirmado",
                  "tratamiento": "Tratamiento médico conservador y control en 30 días",
                  "observaciones": "Paciente tolera procedimiento sin complicaciones",
                  "notas": "Resultado de laboratorio adjunto en copia digital"
                }
                """;

        String cleanEndpoint = endpoint.startsWith("/") ? endpoint.substring(1) : endpoint;

        for (int i = 1; i <= repeticiones; i++) {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(BASE_URL + cleanEndpoint))
                    .header("Content-Type", "application/json")
                    .header("Authorization", "Bearer " + jwtToken)
                    .POST(HttpRequest.BodyPublishers.ofString(examenPayload))
                    .build();

            long startNs = System.nanoTime();
            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            long elapsedMs = (System.nanoTime() - startNs) / 1_000_000;

            statusCodes.add(response.statusCode());
            responseTimesMs.add(elapsedMs);
            System.out.printf("[CP-08] Ejecución %d -> HTTP %d en %d ms%n", i, response.statusCode(), elapsedMs);
        }
    }

    @Entonces("cada respuesta de la API debe ser exitosa y responder en menos de {int} ms")
    public void verificarTiempoMaximoRespuesta(int umbralMs) {
        Assert.assertFalse("No se registraron ejecuciones de la API", responseTimesMs.isEmpty());

        for (int i = 0; i < responseTimesMs.size(); i++) {
            int status = statusCodes.get(i);
            long elapsedMs = responseTimesMs.get(i);

            Assert.assertTrue(
                    String.format("Ejecución %d devolvió HTTP %d en lugar de 2xx", i + 1, status),
                    status >= 200 && status < 300
            );
            Assert.assertTrue(
                    String.format("FALLO NFR-PERF-1 (CP-08): Ejecución %d tardó %d ms (umbral máximo: %d ms)",
                            i + 1, elapsedMs, umbralMs),
                    elapsedMs < umbralMs
            );
        }
    }

    @After
    public void tearDown() {
        if (driver != null) {
            driver.quit();
            driver = null;
        }
    }
}

