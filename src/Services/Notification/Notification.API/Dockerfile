FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY ["src/Services/Notification/Notification.API/Notification.API.csproj", "src/Services/Notification/Notification.API/"]
COPY ["src/Shared/Hotel.Contracts/Hotel.Contracts.csproj", "src/Shared/Hotel.Contracts/"]
RUN dotnet restore "src/Services/Notification/Notification.API/Notification.API.csproj"

COPY ["src/Services/Notification/Notification.API/", "src/Services/Notification/Notification.API/"]
COPY ["src/Shared/Hotel.Contracts/", "src/Shared/Hotel.Contracts/"]
WORKDIR "/src/src/Services/Notification/Notification.API"
RUN dotnet publish "Notification.API.csproj" -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "Notification.API.dll"]
