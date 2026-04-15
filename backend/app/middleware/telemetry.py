"""OpenTelemetry middleware configuration"""

from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from opentelemetry.exporter.jaeger.thrift import JaegerExporter
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
from opentelemetry.sdk.resources import Resource, SERVICE_NAME

from app.core.config import settings


def setup_telemetry(app):
    """Setup OpenTelemetry tracing"""
    if not settings.OTEL_ENABLED:
        return
    
    # Create resource
    resource = Resource(attributes={
        SERVICE_NAME: settings.OTEL_SERVICE_NAME
    })
    
    # Create tracer provider
    provider = TracerProvider(resource=resource)
    
    # Create Jaeger exporter
    jaeger_exporter = JaegerExporter(
        agent_host_name=settings.OTEL_EXPORTER_OTLP_ENDPOINT.split("://")[1].split(":")[0],
        agent_port=int(settings.OTEL_EXPORTER_OTLP_ENDPOINT.split(":")[-1]),
    )
    
    # Add span processor
    provider.add_span_processor(BatchSpanProcessor(jaeger_exporter))
    
    # Set global tracer provider
    trace.set_tracer_provider(provider)
    
    # Instrument FastAPI
    FastAPIInstrumentor.instrument_app(app)
