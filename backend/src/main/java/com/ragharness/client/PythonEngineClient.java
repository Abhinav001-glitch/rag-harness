
package com.ragharness.client;

import com.fasterxml.jackson.databind.ObjectMapper;

import com.ragharness.dto.PythonDatasetEvaluationRequest;
import com.ragharness.dto.PythonDatasetEvaluationResponse;
import com.ragharness.exception.PythonEngineUnavailableException;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.Objects;

@Component
public class PythonEngineClient {

    private final RestClient restClient;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private final String baseUrl;

    public PythonEngineClient(
            RestClient pythonRestClient,
            ObjectMapper objectMapper,
            @Value("${ai.engine.base-url}") String baseUrl) {

        this.restClient = pythonRestClient;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).build();
        this.baseUrl = baseUrl.replaceAll("/+$", "");
    }

    public Map<String, Object> healthCheck() {
        try {
            Map<String, Object> response = restClient.get()
                    .uri("/health")
                    .retrieve()
                    .body(Map.class);

            if (response == null) {
                throw new PythonEngineUnavailableException(
                        "Python AI Engine returned an empty response.",
                        null);
            }

            return response;

        } catch (RestClientException ex) {
            throw new PythonEngineUnavailableException(
                    "Python AI Engine is unavailable. Check that it is running on port 8000.",
                    ex);
        }
    }

    public PythonDatasetEvaluationResponse evaluateDataset(
            PythonDatasetEvaluationRequest request) {

        Objects.requireNonNull(
                request,
                "Evaluation request must not be null.");

        try {
            // Serialize the request into JSON.
            String requestJson = objectMapper.writeValueAsString(request);

            byte[] requestBytes = requestJson.getBytes(StandardCharsets.UTF_8);

            System.out.println("JSON payload being sent to Python:");
            System.out.println(requestJson);
            System.out.println("Payload byte length: " + requestBytes.length);

            // Explicitly construct the HTTP request.
            HttpRequest httpRequest = HttpRequest.newBuilder()
                    .uri(URI.create(baseUrl + "/evaluate/dataset"))
                    .header("Content-Type", "application/json")
                    .header("Accept", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofByteArray(requestBytes))
                    .build();

            System.out.println("Sending request to: " +
                    baseUrl + "/evaluate/dataset");

            // Send the request.
            HttpResponse<String> httpResponse = httpClient.send(
                    httpRequest,
                    HttpResponse.BodyHandlers.ofString(
                            StandardCharsets.UTF_8));
            System.out.println("Request URI: " + httpRequest.uri());
            System.out.println("Request method: " + httpRequest.method());
            System.out.println("Request headers: " + httpRequest.headers().map());
            System.out.println(
                    "Request body publisher length: " +
                            httpRequest.bodyPublisher()
                                    .map(p -> p.contentLength())
                                    .orElse(-1L));
            System.out.println("HTTP version: " + httpRequest.version());

            System.out.println("Python HTTP status: " +
                    httpResponse.statusCode());

            System.out.println("Python response:");
            System.out.println(httpResponse.body());

            if (httpResponse.statusCode() < 200 ||
                    httpResponse.statusCode() >= 300) {

                throw new PythonEngineUnavailableException(
                        "Python evaluation failed. HTTP status: "
                                + httpResponse.statusCode()
                                + ". Response: "
                                + httpResponse.body(),
                        null);
            }

            PythonDatasetEvaluationResponse response = objectMapper.readValue(
                    httpResponse.body(),
                    PythonDatasetEvaluationResponse.class);

            if (response == null ||
                    response.aggregate_metrics() == null) {

                throw new PythonEngineUnavailableException(
                        "Python AI Engine returned an invalid evaluation response.",
                        null);
            }

            return response;

        } catch (IOException ex) {
            throw new PythonEngineUnavailableException(
                    "Failed to serialize the request or read the Python response.",
                    ex);

        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();

            throw new PythonEngineUnavailableException(
                    "Python dataset evaluation request was interrupted.",
                    ex);
        }
    }
}