FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY ["src/Services/Auth/Auth.API/Auth.API.csproj", "src/Services/Auth/Auth.API/"]
RUN dotnet restore "src/Services/Auth/Auth.API/Auth.API.csproj"

COPY ["src/Services/Auth/Auth.API/", "src/Services/Auth/Auth.API/"]
WORKDIR "/src/src/Services/Auth/Auth.API"
RUN dotnet publish "Auth.API.csproj" -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "Auth.API.dll"]
