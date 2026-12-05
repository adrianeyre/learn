{{/*
The chart's name: learn-cafe, unless nameOverride is set.
*/}}
{{- define "learn-cafe.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/*
The name every object in a release starts with: the release's name, so the release cafe makes the Deployment cafe,
the ConfigMap cafe-config and so on, like sample-app/k8s. fullnameOverride replaces it. Names are cut to
63 characters, the longest Kubernetes allows.
*/}}
{{- define "learn-cafe.fullname" -}}
{{- default .Release.Name .Values.fullnameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/*
The chart's name and version, for the helm.sh/chart label.
*/}}
{{- define "learn-cafe.chart" -}}
{{- printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/*
Labels on every object.
*/}}
{{- define "learn-cafe.labels" -}}
helm.sh/chart: {{ include "learn-cafe.chart" . }}
{{ include "learn-cafe.selectorLabels" . }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end }}

{{/*
The labels the Service and Deployment use to find this release's Pods.
*/}}
{{- define "learn-cafe.selectorLabels" -}}
app.kubernetes.io/name: {{ include "learn-cafe.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end }}

{{/*
The café image, with the tag defaulting to the chart's appVersion.
*/}}
{{- define "learn-cafe.image" -}}
{{- printf "%s:%s" .Values.image.repository (.Values.image.tag | default .Chart.AppVersion) }}
{{- end }}
