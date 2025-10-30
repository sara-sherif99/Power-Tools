using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Client;
using PowerToolsConsoleApp.Tools;
using System;
using System.ServiceModel.Description;
using System.Web.Script.Serialization;

namespace PowerToolsConsoleApp
{
    internal class PowerTools
    {
        static void Main(string[] args)
        {
            try
            {
                string connection = args[0];
                string toolName = args[1];

                IOrganizationService organizationService = ConnectToCRM(connection);

                switch (toolName)
                {
                    case "ExecuteFetchXML":
                        Console.Out.WriteLine(ExecuteFetchXML.RunFetchXMLQuery(organizationService, args[2]));
                        break;

                    default:
                        return;
                }
            } catch(Exception ex){
                Console.Out.WriteLine(ex.Message);
            }
            
        }

        private static IOrganizationService ConnectToCRM(string connection)
        {
            try
            {
                JavaScriptSerializer serializer = new JavaScriptSerializer();
                Connection conn = serializer.Deserialize<Connection>(connection);

                ClientCredentials clientcredentials = new ClientCredentials();
                clientcredentials.UserName.UserName = conn.username;
                clientcredentials.UserName.Password = conn.password;
                System.Net.ServicePointManager.SecurityProtocol = System.Net.SecurityProtocolType.Tls12;
                Uri oUri = new Uri(conn.url + "/XRMServices/2011/Organization.svc");

                OrganizationServiceProxy serviceProxy = new OrganizationServiceProxy(oUri, null, clientcredentials, null);
                var service = (IOrganizationService)serviceProxy;
                return service;
            }
            catch (Exception ex)
            {
                throw new Exception(ex.Message);
            }
        }
        class Connection
        {
            public string url { get; set; }
            public string username { get; set; }
            public string password { get; set; }
        }
    }
}
